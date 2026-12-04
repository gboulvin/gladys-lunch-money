// -----------------------------------------------------------------------------
// Dashboard widget (manifest `widgets`): a declarative content rendered by the
// Gladys core. The live tiles follow the published device states; the status
// rows come from the last snapshot the poller read (no network call here).
// -----------------------------------------------------------------------------

import { createLogger, WIDGET_COLORS } from '@gladysassistant/integration-sdk';
import { BUDGET_WIDGET, budget } from './devices/budget.js';

const logger = createLogger({ name: 'widgets' });

const ACTIONS = { REFRESH: 'refresh' };

// A live tile references a feature by its external_id, read from the discovery
// payload itself so the widget and the device never disagree.
function featureId(gladys, config, name) {
  const device = budget.buildDevice(gladys, config);
  return device.features.find((feature) => feature.name === name).external_id;
}

function statusItems(snapshot) {
  if (!snapshot) {
    return [
      {
        label: { en: 'Status', fr: 'État', de: 'Status', es: 'Estado' },
        icon: 'clock',
        value: {
          en: 'Waiting for the first sync',
          fr: 'En attente de la 1re synchronisation',
          de: 'Warten auf die erste Synchronisierung',
          es: 'Esperando la primera sincronización',
        },
        color: WIDGET_COLORS.NEUTRAL,
      },
    ];
  }
  const { overBudget, unclearedCount, currency } = snapshot;
  return [
    {
      label: {
        en: 'Categories over budget',
        fr: 'Catégories hors budget',
        de: 'Kategorien über Budget',
        es: 'Categorías sobre presupuesto',
      },
      icon: 'alert-triangle',
      value: String(overBudget.length),
      color: overBudget.length > 0 ? WIDGET_COLORS.DANGER : WIDGET_COLORS.SUCCESS,
    },
    {
      label: {
        en: 'Transactions to review',
        fr: 'Transactions à vérifier',
        de: 'Zu prüfende Transaktionen',
        es: 'Transacciones por revisar',
      },
      icon: 'inbox',
      value: String(unclearedCount),
      color: unclearedCount > 0 ? WIDGET_COLORS.WARNING : WIDGET_COLORS.SUCCESS,
    },
    {
      label: { en: 'Currency', fr: 'Devise', de: 'Währung', es: 'Moneda' },
      icon: 'dollar-sign',
      value: currency || '-',
      color: WIDGET_COLORS.NEUTRAL,
    },
  ];
}

export const WIDGETS = {
  [BUDGET_WIDGET]: {
    async get(gladys, { config }) {
      logger.debug(`onWidgetGet <- ${BUDGET_WIDGET}`);
      return {
        ttl_seconds: 300,
        components: [
          {
            type: 'value',
            label: {
              en: 'Remaining this month',
              fr: 'Reste ce mois-ci',
              de: 'Verbleibend diesen Monat',
              es: 'Restante este mes',
            },
            icon: 'wallet',
            device_feature: featureId(gladys, config, 'Remaining this month'),
          },
          {
            type: 'value',
            label: { en: 'Net balance', fr: 'Solde net', de: 'Nettosaldo', es: 'Saldo neto' },
            icon: 'landmark',
            device_feature: featureId(gladys, config, 'Net balance'),
          },
          { type: 'status', items: statusItems(budget.getLatest()) },
          {
            type: 'button',
            label: { en: 'Refresh', fr: 'Actualiser', de: 'Aktualisieren', es: 'Actualizar' },
            icon: 'refresh-cw',
            style: 'secondary',
            action: { key: ACTIONS.REFRESH },
          },
        ],
      };
    },

    async action(gladys, { actionKey, config }) {
      logger.info(`onWidgetAction <- ${BUDGET_WIDGET}.${actionKey}`);
      if (actionKey === ACTIONS.REFRESH) {
        const { remaining } = await budget.refresh(gladys, config);
        return {
          en: `Updated: ${remaining} left this month.`,
          fr: `Mis à jour : ${remaining} restant ce mois-ci.`,
          de: `Aktualisiert: ${remaining} verbleibend diesen Monat.`,
          es: `Actualizado: quedan ${remaining} este mes.`,
        };
      }
      throw new Error(`Unknown widget action: ${actionKey}`);
    },
  },
};

/** Ask the core to re-pull every widget now instead of waiting for the TTL. */
export function refreshWidgets(gladys) {
  for (const key of Object.keys(WIDGETS)) {
    gladys.requestWidgetRefresh(key);
  }
}
