# Rechner Pro Mobile

Expo Router foundation for the native Rechner Pro application.

Current version: `0.1.0`

## Included

- Native stack navigation with a route matching `/`
- Honest foundation dashboard without mock business records
- Functional local calculator
- Pure, tested calculator domain
- Expo Go first workflow
- Codex Run, Run Web, and Expo Doctor actions

Checkout, debt, stock, closing, authentication, and persistence are
deliberately not copied from the web application yet.

The architecture and migration boundaries are documented in
`docs/architecture/mobile-foundation.md`.

## Requirements

- Node.js 22.13 or newer
- npm
- Expo Go for native device testing

## Commands

From the repository root:

```text
npm --prefix apps/mobile ci
npm --prefix apps/mobile start
npm --prefix apps/mobile run typecheck
npm --prefix apps/mobile test
npm --prefix apps/mobile run export:web
```

From `apps/mobile/`, the same Expo start path is available through:

```text
./script/build_and_run.sh
```

Other supported action modes are `--web`, `--android`, `--ios`,
`--export-web`, `--doctor`, and `--help`.

## Versioning

The mobile package follows Semantic Versioning. Keep the versions in
`package.json` and `app.json` synchronized and record user-visible or
engineering-relevant changes in `CHANGELOG.md`.

Read `AGENTS.md` in this directory before changing mobile code.
