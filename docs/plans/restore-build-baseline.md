# Restore the original web build baseline

Status: deferred while `docs/plans/mobile-app-foundation.md` is active.

## Purpose and observable outcome

Restore the checked-in Retail Manager web application to a reproducible,
type-safe baseline without redesigning business workflows. Completion means
the existing source type-checks, builds on Windows and Replit, has regression
coverage for the repaired behavior, and passes a rendered smoke test.

## Current architecture

- `client/` is a React/Vite application.
- `client/src/lib/store.tsx` owns the local reducer and LocalStorage state.
- `server/` hosts Vite during development and built assets in production.
- The original checkout contains no automated-test or lint scripts.
- `apps/mobile/` contains an isolated Expo foundation. It does not import or
  alter the current web reducer.

## Scope and safety constraints

- Correct the six confirmed TypeScript errors without inventing new behavior.
- Make npm scripts work on Windows and Replit.
- Add focused regression tests for repaired reducer behavior.
- Update vulnerable dependencies only through compatible, verified releases.
- Keep all business data local; do not deploy or alter production data.
- Deliver completed, validated milestones through the repository Git/PR
  workflow.
- Recreate the requested Codex and mobile project guidance before further
  application implementation.

## Non-goals

- No TradingView integration in this milestone.
- No Expo runtime scaffold or mobile UI.
- No claim of legal, accounting, privacy, or security compliance.
- No redesign of sales, debt, stock, closing, or authentication rules.

## Invariants

- Existing reducer actions must either be typed and handled or removed from UI
  callers; no successful UI message may represent an unhandled action.
- Existing stored state shape remains readable.
- The current web application remains available while fixes are developed.

## Milestones

- [x] Reproduce type-check, build, and audit failures from clean Git `HEAD`.
- [x] Add root, project-config, plan, and mobile Codex guidance.
- [ ] Repair type/build blockers with focused regression tests.
- [ ] Make development and production scripts cross-platform.
- [ ] Apply compatible dependency security updates.
- [ ] Pass type-check, tests, production build, and rendered smoke flow.

## Progress log

- 2026-07-30: Reset to `e9ba3e4` at user request and removed all prior
  uncommitted work.
- 2026-07-30: Reproduced six TypeScript errors, a Rollup missing-export error,
  and six npm audit findings.
- 2026-07-30: Added the requested `AGENTS.md` chain, trusted project
  `.codex/config.toml`, project map, plan convention, and mobile handoff.
- 2026-07-30: Deferred web repair while the separately scoped mobile
  foundation is implemented. No web source has been changed.

## Decisions and rejected alternatives

- Repair the original code in small milestones rather than restoring the
  deleted broad hardening patch.
- Do not silence TypeScript errors with casts or `any`.
- Do not run `npm audit fix --force`; review compatible updates instead.
- Keep the Codex project configuration free of credentials, provider settings,
  and model pins.

## Validation

- `npm ci`
- `npm run check`
- `npm test`
- `npm run build`
- Start the web app and exercise the repaired flow in a browser.
- Inspect browser console errors and warnings.

## Rollback

The future web repair must use its own scoped commit(s). The isolated mobile
foundation can be reverted without changing existing web source or browser
business data.

## Remaining risks

- LocalStorage-only state cannot provide durable multi-user authentication,
  tamper-resistant audit history, or reliable cross-device synchronization.
- Business-domain correctness beyond the confirmed compilation failures needs
  a separate reviewed milestone.
