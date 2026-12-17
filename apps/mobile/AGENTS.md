# Rechner Pro mobile guidance

These instructions apply to everything under `apps/mobile/` and extend the
repository root `AGENTS.md`.

## Architecture

- Use Expo Router with TypeScript.
- Keep routes in `app/`, reusable native UI in `src/components/`, platform
  services in `src/services/`, and mobile tests beside the code they cover.
- Import platform-neutral business functions from an explicit shared package
  only after those functions have independent tests.
- Keep screen components thin; business decisions belong in domain functions.

## Expo Go first

- The first runnable mobile milestone must work in Expo Go.
- Use `npx expo install` for Expo-managed native dependencies.
- Do not introduce a custom development build until a documented requirement
  cannot be met in Expo Go.

## Native boundaries

- Do not copy DOM elements, browser LocalStorage, CSS-only behavior, or
  Tailwind-only styles into React Native.
- Use React Native primitives, `StyleSheet`, accessibility props, safe-area
  handling, and platform-appropriate navigation.
- Wrap storage behind a typed service and validate persisted data before use.
- Treat WebView content as a separate trust boundary; validate messages in
  both directions.

## Business and security

- Do not duplicate checkout, debt, stock, closing, or limit calculations in
  screen code.
- Do not store raw PINs, access tokens, or unlocked-session state in business
  exports.
- Do not display a successful sale, payment, import, or synchronization until
  the underlying operation reports success.
- Never invent legal or accounting conclusions for mobile presentation.

## Validation

From the repository root, once scaffolded:

- `npm --prefix apps/mobile run typecheck`
- `npm --prefix apps/mobile test`
- `npm --prefix apps/mobile start`

Exercise changed flows in Expo Go on a supported device or simulator and check
Metro plus device logs before marking a milestone complete.

## Versioning and delivery

- Keep `package.json`, `app.json`, and `CHANGELOG.md` on the same Semantic
  Versioning release number.
- Update `README.md`, the mobile architecture document, and the active ExecPlan
  whenever commands, boundaries, runtime requirements, or supported flows
  change.
- Commit, push, and update the pull request only after the scoped mobile
  milestone passes its required checks.
