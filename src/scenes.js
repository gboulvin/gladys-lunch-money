// -----------------------------------------------------------------------------
// Scene actions (manifest `scene_actions`), keyed by the manifest key and
// registered by index.js with `gladys.onSceneAction`. Scene TRIGGERS are fired
// by the budget device (src/devices/budget.js).
//
// A scene action fires no scene event (a scene bound to it would loop), and a
// failure fails this action only.
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';
import { budget } from './devices/budget.js';

const logger = createLogger({ name: 'scenes' });

export const SCENE_ACTIONS = {
  // Read Lunch Money now and return the figures to the following actions.
  async refresh_budget(gladys, { config }) {
    logger.info('Scene action refresh_budget');
    const snapshot = await budget.refresh(gladys, config);
    return {
      remaining: snapshot.remaining,
      spent: snapshot.spent,
      over_budget_count: snapshot.overBudget.length,
      uncleared_count: snapshot.unclearedCount,
    };
  },
};
