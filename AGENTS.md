# Rechner Pro repository guidance

## Repository layout

- `client/` contains the existing React/Vite web application.
- `server/` contains the Express development and static host.
- `shared/` contains code shared by the current web server.
- `apps/mobile/` is reserved for the Expo Router mobile application.
- `docs/plans/` contains execution plans and validation evidence.

## Planning

- Read `PLANS.md` before multi-file migrations or changes to payments,
  balances, stock, audit records, persistence, authentication, compliance, or
  the mobile application.
- Create or update the active plan before implementation.
- Keep progress, decisions, validation evidence, and remaining risks current.
- Do not claim legal, tax, accounting, privacy, or security compliance from
  application code alone.

## Required commands

Run from the repository root:

- Install: `npm ci`
- Type check: `npm run check`
- Unit tests after the planned harness is added: `npm test`
- Production build: `npm run build`
- Web development: `npm run dev:client`

Once the mobile application is scaffolded:

- Mobile development: `npm --prefix apps/mobile start`
- Mobile type check: `npm --prefix apps/mobile run typecheck`
- Mobile tests: `npm --prefix apps/mobile test`

## Engineering rules

- Keep TypeScript strict and avoid `any` in business-domain code.
- Centralize sales, debt, stock, audit, closing, and limit calculations in
  pure, tested functions.
- Generate identifiers once and pass the same identifier through related
  actions, records, audit entries, and receipts.
- Use explicit rounding for money and measured quantities.
- Use `Europe/Berlin` business-day boundaries.
- Do not infer customer-facing facts from array positions, hashes, or mock
  data.
- Do not persist raw secrets or an unlocked-session flag in business exports.
- Validate and version imported and persisted state before use.
- Preserve compatible `rechner_pro_state_v1` data where safe migration is
  possible.
- Never commit secrets, `dist/`, `node_modules/`, screenshots, traces, or
  temporary scripts.

## Mobile rules

- Follow the closer instructions in `apps/mobile/AGENTS.md`.
- Keep the existing web app usable while mobile is developed beside it.
- Use Expo Router and prove the first milestones in Expo Go.
- Shared business logic must remain platform-neutral and independently tested.

## Definition of done

- Relevant regression tests pass.
- Type checking and production builds pass.
- The changed flow is exercised in a rendered application.
- Browser or device console output is checked.
- Security-sensitive changes include negative tests.
- Final diffs contain no unrelated generated files or secrets.

## Delivery workflow

- Treat a milestone as complete only after its version, changelog, technical
  documentation, active ExecPlan, and validation evidence agree.
- Use a scoped `codex/*` branch and stage only files that belong to the
  milestone.
- After the required checks pass, commit the milestone, push the branch, and
  create or update its pull request.
- Do not push a knowingly failing or partial milestone merely to create a
  checkpoint. Record independent pre-existing failures explicitly instead.
- A push or pull request does not authorize deployment, publication, an
  app-store submission, or production-data changes.

## Code review rules

- Treat incorrect totals, balances, stock, receipt identity, business dates,
  or access control as release blockers.
- Flag success messages for actions the reducer or persistence layer did not
  complete.
- Flag legal or accounting claims not derived from validated data and a
  documented rule.
