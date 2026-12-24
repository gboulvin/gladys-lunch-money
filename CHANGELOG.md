# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

## [1.1.1] - 2026-12-24

### Security

- Runtime dependency `ws` updated to 8.23.4 (GHSA-37g9-w4hg-h9qr: memory exhaustion through unbounded automatic pong replies).

## [1.1.0] - 2026-12-04

### Added

- First version of the Lunch Money integration, created from the Gladys JavaScript template.
- Budget device: budgeted, spent and remaining amounts of the month, and net balance of the accounts, read from the Lunch Money cloud API.
- Scene triggers `budget_exceeded` and `new_uncleared_transactions`, scene action `refresh_budget`, and the `budget_overview` dashboard widget.
- `test_connection` configuration action, and an API key field.
- Descriptions and texts in English, French, German and Spanish; documentation in the four languages; cover image.

### Changed

- The integration only uses the `cloud` transport.
- Checked `@gladysassistant/integration-sdk`: `0.16.1` is already the latest version.

### Removed

- The template demo devices, weather provider and their manifest entries, tests and documentation.

[Unreleased]: https://github.com/gboulvin/gladys-lunch-money/compare/v1.1.1...HEAD
[1.1.1]: https://github.com/gboulvin/gladys-lunch-money/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/gboulvin/gladys-lunch-money/releases/tag/v1.1.0
