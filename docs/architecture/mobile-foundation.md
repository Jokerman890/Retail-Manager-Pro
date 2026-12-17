# Mobile application foundation

## Status

Version `0.1.0` establishes an isolated Expo Router application in
`apps/mobile/`. It is a development foundation, not a production checkout or
business-data client.

## Runtime and navigation

- Expo SDK 57 and React Native 0.86
- Node.js 22.13 or newer
- Expo Router with file-based routes
- Expo Go as the first native runtime
- Static web export as an additional deterministic build check

The root stack currently exposes:

| Route | Purpose | Data boundary |
| --- | --- | --- |
| `/` | Mobile operations dashboard | Static capability status only |
| `/calculator` | Local calculator | In-memory calculation state only |

## Source boundaries

- `src/app/` contains route components and stack configuration.
- `src/components/` contains reusable React Native presentation components.
- `src/domain/` contains platform-neutral, pure domain functions and tests.
- `src/theme/` contains shared visual tokens.
- `script/build_and_run.sh` is the canonical Codex/terminal launch adapter.

Routes may orchestrate UI state, but checkout, balances, stock, receipts,
business dates, audit records, and limits must eventually come from tested
platform-neutral domain modules. React Native components must not infer these
facts from persisted UI state.

## Persistence and trust boundaries

This release has no persistence and no authenticated API. It deliberately does
not copy browser LocalStorage, the web PIN flow, unlocked-session flags, or web
reducers into the mobile package.

Before business records can be added:

1. Extract and test platform-neutral domain behavior.
2. Define a versioned schema and safe migration path.
3. Introduce a typed storage or authenticated API adapter.
4. Add negative tests for malformed data and unauthorized access.
5. Exercise the native flow and inspect runtime logs.

A future TradingView or other WebView integration is a separate trust
boundary. Message payloads must be validated in both directions and no
credential may be injected into page content.

## Development and validation

Run from the repository root:

```text
npm --prefix apps/mobile ci
npm --prefix apps/mobile exec -- expo install --check
npm --prefix apps/mobile run typecheck
npm --prefix apps/mobile test
npm --prefix apps/mobile run export:web
npm --prefix apps/mobile start
```

From `apps/mobile/`, Codex actions call `script/build_and_run.sh`. The default
action keeps Metro in the foreground for Expo Go. The web action is suitable
for rendered browser validation, but it does not replace native device or
simulator validation.

## Versioning and delivery

The mobile package uses Semantic Versioning. `package.json`, `app.json`, and
`CHANGELOG.md` must describe the same release. A completed milestone updates
the active ExecPlan and technical documentation, passes its scoped checks, is
committed on a `codex/*` branch, pushed, and delivered through a pull request.

Deployment, EAS builds, app-store publication, and production-data changes
remain separate explicitly approved actions.
