// -----------------------------------------------------------------------------
// Lunch Money API client (https://lunchmoney.dev, API v1, cloud only).
//
// One call to `fetchSnapshot` reads everything the integration publishes: the
// budget of the current month, the balances of the accounts and the number of
// transactions waiting for a review. `fetchImpl` is injectable so the tests
// never touch the network.
// -----------------------------------------------------------------------------

export const API_URL = 'https://dev.lunchmoney.app/v1';

// Account types that owe money: their balance counts negatively in the net balance.
const LIABILITY_TYPES = new Set(['credit', 'loan']);

const round = (value) => Math.round(value * 100) / 100;

const toNumber = (value) => {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
};

/** `YYYY-MM-DD` of a date, in UTC. */
const isoDay = (date) => date.toISOString().slice(0, 10);

/** First and last day of the month of `now`, plus the key Lunch Money uses in budget data. */
export function monthRange(now = new Date()) {
  const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  const end = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 0));
  return { start: isoDay(start), end: isoDay(end) };
}

async function request(path, apiKey, fetchImpl, query = {}) {
  if (!apiKey) {
    throw new Error('Lunch Money API key is missing');
  }
  const url = new URL(`${API_URL}${path}`);
  for (const [key, value] of Object.entries(query)) {
    url.searchParams.set(key, value);
  }
  const response = await fetchImpl(url, {
    headers: { Authorization: `Bearer ${apiKey}`, Accept: 'application/json' },
    signal: AbortSignal.timeout(20_000),
  });
  if (!response.ok) {
    // Never include the key or the response body in the message.
    throw new Error(`Lunch Money API answered HTTP ${response.status} for ${path}`);
  }
  return response.json();
}

/** Read the profile: used to check the API key. */
export async function fetchProfile(apiKey, { fetchImpl = fetch } = {}) {
  const me = await request('/me', apiKey, fetchImpl);
  return {
    userName: me.user_name ?? '',
    currency: String(me.primary_currency ?? '').toUpperCase(),
  };
}

/**
 * Sum the budget of the month. Only categories with a budget count, so that
 * "spent" and "budgeted" compare like with like. Income categories and the
 * ones excluded from the budget are ignored.
 */
export function summarizeBudgets(budgets, monthStart) {
  let budgeted = 0;
  let spent = 0;
  const overBudget = [];
  for (const item of Array.isArray(budgets) ? budgets : []) {
    if (item.is_income || item.exclude_from_budget || item.is_group) continue;
    const month = item.data?.[monthStart];
    if (!month) continue;
    const limit = toNumber(month.budget_to_base ?? month.budget_amount);
    if (limit <= 0) continue;
    const used = toNumber(month.spending_to_base);
    budgeted += limit;
    spent += used;
    if (used > limit) {
      overBudget.push({
        category: String(item.category_name ?? item.category_id ?? ''),
        budgeted: round(limit),
        spent: round(used),
      });
    }
  }
  return { budgeted: round(budgeted), spent: round(spent), overBudget };
}

function sumBalances(accounts, liabilityOf) {
  let total = 0;
  for (const account of accounts) {
    const amount = toNumber(account.to_base ?? account.balance);
    total += LIABILITY_TYPES.has(liabilityOf(account)) ? -Math.abs(amount) : amount;
  }
  return total;
}

/**
 * Read the full state of the account.
 * @returns {Promise<{currency: string, budgeted: number, spent: number, remaining: number,
 *   overBudget: {category: string, budgeted: number, spent: number}[], netBalance: number,
 *   unclearedCount: number, updatedAt: string}>}
 */
export async function fetchSnapshot(apiKey, { fetchImpl = fetch, now = new Date() } = {}) {
  const { start, end } = monthRange(now);
  const [profile, budgets, assets, plaid, uncleared] = await Promise.all([
    fetchProfile(apiKey, { fetchImpl }),
    request('/budgets', apiKey, fetchImpl, { start_date: start, end_date: end }),
    request('/assets', apiKey, fetchImpl),
    request('/plaid_accounts', apiKey, fetchImpl),
    request('/transactions', apiKey, fetchImpl, {
      start_date: `${now.getUTCFullYear() - 1}-01-01`,
      end_date: end,
      status: 'uncleared',
    }),
  ]);
  const { budgeted, spent, overBudget } = summarizeBudgets(budgets, start);
  const netBalance =
    sumBalances(assets.assets ?? [], (a) => a.type_name) +
    sumBalances(plaid.plaid_accounts ?? [], (a) => a.type);
  return {
    currency: profile.currency,
    budgeted,
    spent,
    remaining: round(budgeted - spent),
    overBudget,
    netBalance: round(netBalance),
    unclearedCount: (uncleared.transactions ?? []).length,
    updatedAt: now.toISOString(),
  };
}
