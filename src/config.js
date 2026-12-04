// -----------------------------------------------------------------------------
// Integration configuration, filled in by the user from the `config_schema` of
// `gladys-assistant-integration.json`. This module provides the defaults and
// normalizes the received object so the rest of the code never meets
// `undefined`.
// -----------------------------------------------------------------------------

// MUST stay consistent with the `default` values of the manifest `config_schema`.
export const DEFAULT_CONFIG = {
  api_key: '',
  // Seconds between two reads of Lunch Money. Gladys polls at most once a
  // minute: slower intervals are applied by skipping polls (see createPoller).
  poll_frequency: 900,
};

/**
 * Merge the user config with the defaults.
 * @param {Record<string, unknown>} raw config returned by the SDK
 */
export function normalizeConfig(raw = {}) {
  return {
    ...DEFAULT_CONFIG,
    ...raw,
    api_key: String(raw.api_key ?? DEFAULT_CONFIG.api_key).trim(),
    // Config may arrive as strings from a form.
    poll_frequency: Number(raw.poll_frequency ?? DEFAULT_CONFIG.poll_frequency),
  };
}
