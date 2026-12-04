// -----------------------------------------------------------------------------
// Device: LUNCH MONEY BUDGET
// One read-only device holding the month's budget (budgeted, spent, remaining)
// and the net balance of the accounts. It is polled; each poll also fires the
// scene triggers `budget_exceeded` and `new_uncleared_transactions` on the
// TRANSITION that produced them (never once per poll).
// -----------------------------------------------------------------------------

import {
  createLogger,
  DEVICE_FEATURE_CATEGORIES,
  DEVICE_FEATURE_TYPES,
  DEVICE_POLL_FREQUENCIES,
} from '@gladysassistant/integration-sdk';
import { fetchProfile, fetchSnapshot } from '../lunchmoney.js';

const DEVICE_TYPE = 'budget';
const logger = createLogger({ name: DEVICE_TYPE });

// The platform id of the (single) budget device. Forever: Gladys keys the
// history, scenes and dashboards on it.
const PLATFORM_DEVICE_ID = 'main';

const FEATURE = {
  BUDGETED: 'budgeted',
  SPENT: 'spent',
  REMAINING: 'remaining',
  NET_BALANCE: 'net-balance',
};

// Keys declared in the manifest `scene_triggers` / `widgets`.
export const BUDGET_EXCEEDED_TRIGGER = 'budget_exceeded';
export const NEW_UNCLEARED_TRIGGER = 'new_uncleared_transactions';
export const BUDGET_WIDGET = 'budget_overview';

// Currency features have no fixed range: a wide one that never clips a value.
const RANGE = { min: -1_000_000_000, max: 1_000_000_000 };

const money = (name, key, ids) => ({
  name,
  external_id: ids.feature(key),
  category: DEVICE_FEATURE_CATEGORIES.CURRENCY,
  type: DEVICE_FEATURE_TYPES.CURRENCY.DECIMAL,
  ...RANGE,
  read_only: true,
  has_feedback: false,
  keep_history: true,
});

/**
 * Create the budget blueprint. `fetchImpl` is injectable for the tests.
 */
export function createBudget({ fetchImpl = fetch } = {}) {
  // Last snapshot read, shown by the dashboard widget.
  let latest = null;
  // What the previous poll saw, to fire an event on a transition only. `null`
  // until the first poll: the first read is a baseline, not an event.
  let previous = null;

  async function publishStates(gladys, snapshot) {
    const ids = gladys.externalIds(DEVICE_TYPE, PLATFORM_DEVICE_ID);
    const states = {
      [FEATURE.BUDGETED]: snapshot.budgeted,
      [FEATURE.SPENT]: snapshot.spent,
      [FEATURE.REMAINING]: snapshot.remaining,
      [FEATURE.NET_BALANCE]: snapshot.netBalance,
    };
    for (const [key, value] of Object.entries(states)) {
      await gladys.publishState(ids.feature(key), value);
    }
  }

  async function fireEvents(gladys, snapshot) {
    if (previous) {
      for (const over of snapshot.overBudget) {
        if (!previous.over.has(over.category)) {
          await gladys.publishSceneEvent(BUDGET_EXCEEDED_TRIGGER, {
            category: over.category,
            budgeted: over.budgeted,
            spent: over.spent,
          });
        }
      }
      if (snapshot.unclearedCount > previous.uncleared) {
        await gladys.publishSceneEvent(NEW_UNCLEARED_TRIGGER, {
          count: snapshot.unclearedCount,
          new_count: snapshot.unclearedCount - previous.uncleared,
        });
      }
    }
    previous = {
      over: new Set(snapshot.overBudget.map((o) => o.category)),
      uncleared: snapshot.unclearedCount,
    };
  }

  return {
    key: DEVICE_TYPE,

    // Scene triggers this device fires (checked against the manifest by the tests).
    sceneTriggers: [BUDGET_EXCEEDED_TRIGGER, NEW_UNCLEARED_TRIGGER],

    deviceExternalId(gladys) {
      return gladys.externalIds(DEVICE_TYPE, PLATFORM_DEVICE_ID).device;
    },

    buildDevice(gladys) {
      const ids = gladys.externalIds(DEVICE_TYPE, PLATFORM_DEVICE_ID);
      return {
        name: 'Lunch Money budget',
        external_id: ids.device,
        should_poll: true,
        poll_frequency: DEVICE_POLL_FREQUENCIES.EVERY_MINUTES,
        features: [
          money('Budgeted this month', FEATURE.BUDGETED, ids),
          money('Spent this month', FEATURE.SPENT, ids),
          money('Remaining this month', FEATURE.REMAINING, ids),
          money('Net balance', FEATURE.NET_BALANCE, ids),
        ],
      };
    },

    /** Read Lunch Money, publish the states and fire the transition events. */
    async onPoll(gladys, config) {
      const snapshot = await fetchSnapshot(config.api_key, { fetchImpl });
      latest = snapshot;
      await publishStates(gladys, snapshot);
      await fireEvents(gladys, snapshot);
      // The widget shows computed values no feature carries: nudge it.
      gladys.requestWidgetRefresh(BUDGET_WIDGET);
    },

    /**
     * On-demand refresh (scene action, widget button). Publishes the states
     * but fires NO scene event: a scene bound to it would loop through the
     * integration. The next poll fires the events of what changed.
     */
    async refresh(gladys, config) {
      const snapshot = await fetchSnapshot(config.api_key, { fetchImpl });
      latest = snapshot;
      await publishStates(gladys, snapshot);
      return snapshot;
    },

    /** Last snapshot read, or `null` before the first successful read. */
    getLatest() {
      return latest;
    },

    actions: {
      // Manifest action `test_connection`: check the API key.
      async test_connection(gladys, { config }) {
        logger.info('Action test_connection');
        try {
          const { userName, currency } = await fetchProfile(config.api_key, { fetchImpl });
          const who = userName || 'Lunch Money';
          return {
            en: `Connected to Lunch Money as ${who} (${currency}).`,
            fr: `Connecté à Lunch Money en tant que ${who} (${currency}).`,
            de: `Mit Lunch Money verbunden als ${who} (${currency}).`,
            es: `Conectado a Lunch Money como ${who} (${currency}).`,
          };
        } catch (err) {
          logger.warn(`test_connection failed: ${err.message}`);
          return {
            en: 'Connection failed: check the API key and your network.',
            fr: 'Échec de la connexion : vérifiez la clé d’API et le réseau.',
            de: 'Verbindung fehlgeschlagen: Prüfen Sie den API-Schlüssel und das Netzwerk.',
            es: 'Error de conexión: compruebe la clave de API y la red.',
          };
        }
      },
    },
  };
}

export const budget = createBudget();
