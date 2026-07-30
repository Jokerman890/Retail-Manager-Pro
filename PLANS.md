# Codex execution plans

Use an execution plan for changes that span multiple source files, affect
business records, or require more than one validation surface.

Each plan under `docs/plans/` records:

1. purpose and observable outcome;
2. current architecture and relevant paths;
3. scope, non-goals, and safety constraints;
4. invariants;
5. ordered milestones;
6. progress and decisions;
7. validation evidence;
8. rollback strategy and remaining risks.

The active plan is `docs/plans/mobile-app-foundation.md`.

Project and nested Codex instructions live in `AGENTS.md` files. Runtime
defaults live in `.codex/config.toml`; they do not replace execution plans.
