// A fake Lunch Money API: no network, deterministic data.
export const NOW = new Date('2026-12-10T12:00:00Z');

export function makeFetch(overrides = {}) {
  const data = {
    '/me': { user_name: 'Alex', primary_currency: 'eur' },
    '/budgets': [
      {
        category_name: 'Food',
        data: { '2026-12-01': { budget_to_base: 300, spending_to_base: 120.5 } },
      },
      {
        category_name: 'Fun',
        data: { '2026-12-01': { budget_to_base: 100, spending_to_base: 130 } },
      },
      { category_name: 'Salary', is_income: true, data: { '2026-12-01': { budget_to_base: 9 } } },
    ],
    '/assets': { assets: [{ type_name: 'cash', to_base: '1000.50' }] },
    '/plaid_accounts': { plaid_accounts: [{ type: 'credit', to_base: '200' }] },
    '/transactions': { transactions: [{ id: 1 }, { id: 2 }] },
    ...overrides,
  };
  const calls = [];
  const fetchImpl = async (url, options) => {
    const path = new URL(url).pathname.replace('/v1', '');
    calls.push({ path, url: String(url), options });
    if (!(path in data)) return { ok: false, status: 404, json: async () => ({}) };
    const body = data[path];
    if (body instanceof Error) throw body;
    if (typeof body === 'number') return { ok: false, status: body, json: async () => ({}) };
    return { ok: true, status: 200, json: async () => body };
  };
  fetchImpl.calls = calls;
  return fetchImpl;
}
