# Changelog

All notable changes to the Rechner Pro mobile application are documented here.
The project follows Semantic Versioning.

## [Unreleased]

- Update SDK 57 dependencies and align Expo Router native peers.

## [0.1.0] - 2026-07-30

### Added

- Expo Router application foundation for Expo Go.
- Native dashboard with explicit module and data-boundary states.
- Local calculator with decimal, percentage, sign, chained-operation, and
  division-by-zero handling.
- Unit tests, strict TypeScript checking, and static web-export validation.
- Codex Run, Run Web, and Expo Doctor project actions.

### Security

- No credentials, production endpoints, persisted sessions, or business
  records are included.
- Checkout, customer, stock, debt, closing, and authentication flows remain
  outside this release until their shared domain and persistence boundaries
  are reviewed.
