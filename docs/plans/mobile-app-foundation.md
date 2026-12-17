# Expo mobile application foundation

## Purpose and observable outcome

Create a runnable Expo Router application under `apps/mobile/` without
disrupting the existing web application. Completion means the mobile package
starts in Expo Go, has native navigation and useful foundation screens, passes
its own type check and tests, and can be launched from a Codex Run action.

## Current architecture and relevant paths

- `client/` remains the existing React/Vite web application.
- `apps/mobile/AGENTS.md` defines the closer native-development rules.
- `apps/mobile/README.md` currently contains only the scaffold handoff.
- The web reducer is not yet a safe cross-platform domain package.
- The mobile package will own its native dependencies and lockfile.

## Scope

- Scaffold an Expo Router TypeScript application in `apps/mobile/`.
- Preserve the existing mobile `AGENTS.md`.
- Add native stack navigation and a route matching `/`.
- Implement a useful dashboard shell and public calculator using React Native
  primitives only.
- Keep calculator/domain logic pure and add focused unit tests.
- Add mobile `start`, `typecheck`, and `test` scripts.
- Add a project-local Codex Run action that starts Expo Go/Metro in the
  foreground.
- Validate Expo configuration, dependency compatibility, type checking, tests,
  static export, and a live Metro start.

## Non-goals

- No checkout, debt, inventory, closing, compliance, or persistence migration.
- No custom Expo development build, EAS build, app-store submission, or
  deployment.
- No TradingView or WebView integration.
- No reuse of browser LocalStorage or DOM components.
- No claim that the mobile shell is production-ready or legally compliant.

## Safety constraints and invariants

- The existing web package and `.replit` workflow remain unchanged.
- Native dependencies stay inside `apps/mobile/package.json`.
- Expo Go is the first runtime target.
- No secrets, production endpoints, or user business data are added.
- Every screen uses native safe-area behavior and accessible controls.
- Business calculations introduced in this milestone are pure and tested.

## Ordered milestones

- [x] Read root/mobile instructions and create this plan before scaffolding.
- [x] Generate the Expo Router package without replacing Codex guidance.
- [x] Implement native navigation, dashboard shell, and calculator.
- [x] Add pure calculator tests and mobile validation scripts.
- [x] Add and validate the Codex Expo Run action.
- [x] Pass install, Expo dependency check, type check, tests, export, and live
  Metro smoke validation.
- [x] Exercise the rendered web target at a mobile viewport and inspect logs.
- [x] Update README, changelog, architecture, progress evidence, decisions, and
  remaining risks.
- [ ] Exercise the same flow in Expo Go on a physical Android device or Android
  emulator. No compatible local device tooling is available in this Windows
  environment.

## Progress log

- 2026-07-30: Approved scope is a new Expo mobile foundation beside the web
  application.
- 2026-07-30: Chose Expo Go first and deferred unstable web business logic.
- 2026-07-30: Added Expo Router SDK 57 package version `0.1.0`, native
  dashboard, calculator, tests, and Codex launch actions.
- 2026-07-30: Expo Doctor identified `newArchEnabled` as invalid in the active
  SDK schema. Removed the unsupported field; all 20 checks then passed.
- 2026-07-30: Rendered the web target at 390 by 844 pixels. Confirmed dashboard
  content, calculator navigation, `7 + 3 = 10`, division-by-zero handling, and
  recovery on the next digit. Browser error/warning logs were empty.
- 2026-07-30: Confirmed the default Expo Go/Metro start path reaches
  `Waiting on http://localhost:8082` in CI mode without startup errors.

## Decisions and rejected alternatives

- Use Expo Router rather than a custom navigation bootstrap.
- Keep a separate mobile lockfile instead of converting the existing root into
  an npm workspace during this milestone.
- Do not copy the web PIN/LocalStorage model; it is browser-specific and not a
  secure native authentication design.
- Do not prebuild native projects because the requested foundation should work
  in Expo Go.
- Do not add optional cloud or deployment actions.
- Do not run `npm audit fix --force`: npm proposes downgrading Expo SDK 57 to
  Expo 46, which is incompatible with the validated scaffold. Track the
  transitive toolchain advisories until Expo publishes a compatible resolution.

## Validation

Evidence collected on 2026-07-30 from the repository root:

| Check | Result |
| --- | --- |
| `npm --prefix apps/mobile ci` | Passed; 623 packages installed from the lockfile |
| `npx expo install --check` from `apps/mobile/` | Passed; dependencies are up to date |
| `npx expo-doctor` from `apps/mobile/` | Passed; 20 of 20 checks |
| `npm --prefix apps/mobile run typecheck` | Passed |
| `npm --prefix apps/mobile test` | Passed; 1 file and 4 tests |
| `npm --prefix apps/mobile run export:web` | Passed; four static routes exported |
| `bash -n script/build_and_run.sh` | Passed |
| `bash script/build_and_run.sh --help` | Passed; all documented modes listed |
| `npm --prefix apps/mobile start -- --port 8082` with `CI=1` | Metro reached the waiting state without startup errors |
| Rendered browser flow at 390 by 844 | Dashboard, navigation, successful and error calculator paths passed |
| Browser warning/error console | Empty |
| JSON/TOML and version consistency check | Passed; both release versions are `0.1.0` |

### SDK 57 dependency review — 2026-12-14

Updated the SDK 57 patch versions and pinned compatible Reanimated and Worklets
peers. This maintenance change does not add routes or change business logic.

- Clean installation, TypeScript, four calculator tests and 21/21 Expo Doctor
  checks passed locally. The separate online `expo install --check` request
  timed out at the proxy. The offline check passed; the installed versions and
  lockfile also match the local SDK 57.0.34 compatibility table.
- Static web export and both Android and iOS JavaScript bundle exports passed.
  Metro returned the Expo Go manifest and bundle for each platform (HTTP 200).
- Chromium at 390 × 844: opened the calculator from the dashboard, checked
  `7 + 3 = 10`, division by zero, recovery on the next digit and Back. No
  browser console warnings or errors were recorded.
- Native acceptance remains open. Run the same steps in Expo Go on a compatible
  Android device or emulator and inspect Metro and device logs before marking
  the foundation complete. Neither the exports nor the browser run prove this.

## Rollback and migration

The mobile application is isolated under `apps/mobile/`. Removing that
directory and restoring the prior guidance files rolls back this milestone
without changing web source or browser data.

## Remaining risks

- Windows cannot provide iOS simulator validation, and this environment has no
  `adb` or Android emulator installation.
- Expo Go device rendering remains unverified. The Expo Go/Metro server and
  mobile web rendering pass, but neither substitutes for a real native device.
- `npm audit` reports 11 moderate transitive findings in the Expo CLI,
  configuration, Xcode, and UUID toolchain. The vulnerable UUID operations are
  not called by the calculator flow, but the dependency risk remains until an
  SDK-compatible upstream resolution is available.
- The web application currently has independent type/build failures recorded
  in `docs/plans/restore-build-baseline.md`.
- Shared business-domain extraction remains a later reviewed migration.
