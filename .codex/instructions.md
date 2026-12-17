# Codex project map

`AGENTS.md` is the authoritative repository instruction file. Codex discovers
it automatically from the repository root.

Before implementation:

1. Inspect the current Git status and applicable `AGENTS.md` chain.
2. Read `PLANS.md`.
3. Update the active file under `docs/plans/` for multi-file or
   business-critical work.
4. Keep web work in `client/` and native work in `apps/mobile/`.

Do not add project-local credentials, API keys, deployment tokens, personal
paths, model pins, MCP credentials, or production endpoints to `.codex/`.

This file is supporting documentation; durable agent instructions belong in
`AGENTS.md`, and Codex runtime settings belong in `.codex/config.toml`.
