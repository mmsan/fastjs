# FastJS agent entrypoint

This is the reusable FastGoTo JavaScript application template, formerly
`fastjs-template`. It is not the shared runtime or a personal command library.

## Read selectively

For Codex and other coding agents, start with [docs/README.md](docs/README.md).
Traverse by task: index → one matching topic → the required subsection or method.
For framework discovery, use the small [capability map](docs/reference/api-members.md).
Each link is a routing choice, not a reading checklist. Follow only relevant links
and stop when the contract needed for the task is known. Read the implementation
for missing arguments, return values or prerequisites; do not infer them from names.
Do not load sibling topics, the full catalog or all runtime sources by default.
Read [runtime fundamentals](docs/foundation/runtime.md) once when unfamiliar
with the project. Read [automation safety](docs/foundation/safety.md) before
adding OS, file, network, clipboard, background or external-service actions.
Use [pinned sources](docs/reference/sources.md) to verify a missing contract;
do not invent an API or infer its signature from its name.

For a selected-text action, use the [selection guide](docs/authoring/processing.md#selected-text-actions)
to choose between copy-only output and explicit write-back before installing files.

For an agent-backed command, follow the [Quick Board result patterns](docs/authoring/agent-results.md)
for native copyable text, optional actions and comparison tables. When using
Antigravity on Windows, see [background CLI launch](docs/authoring/antigravity.md).

## Editing rules

- Put scripts directly in their functional directories; no redundant `my/` layer.
- Shared loaders, communication and hot reload belong in `fastjs-runtime`.
  Do not copy that infrastructure into this application.
- Import shared modules through `fastjs-runtime/...`; install application
  dependencies here. Use `#/...` for this application's own modules.
- Extend global `f` through named exports in `utils/f.js`. Never replace runtime
  members, remove this file, or assume a similarly named script overrides one.
- Preserve the entire leading JS metadata/comment block before imports.
  In `cmd/` and `input/`, retain `switch (child)` with a `default` inside `main`
  for the host's source-based command indexing.
- For reusable/configurable features, read [script configuration](docs/authoring/configuration.md).
  Preserve the feature UUID and library identity; move personal values to local
  configuration, secrets to the host vault, and state to the owning feature space.
  Keep generic branches shared and private business/schema branches application-owned.
  Optional adapters use empty UUID settings and `f.loadFeatureById` per invocation,
  with their own current identity/enablement/configuration checks; see
  [integration contracts](docs/reference/optional-integrations.md).
  Valid ordinary scripts are enabled by default; preserve explicit disable and
  required-field/conflict checks. No per-script trust/hash approval is required.
  Use [script-owned storage](docs/reference/data-files.md) for new ordinary state;
  first managed storage use resolves a missing persistent ID through the protected
  Host writer. Discovery/open/logging never insert IDs; preserve a written ID.
  Do not create signing keys or use the Host's global DB as a storage shortcut.
- Keep template examples generic. No credentials, personal command libraries,
  machine-specific paths, databases, or build/deployment watchers.
- Keep internal task and deployment records in your private application or
  local knowledge base; do not publish them in this reusable starter.
- After JS edits, use `node --check` on affected files and applicable existing
  checks. Do not add tests, test cases, test scripts or test infrastructure unless
  explicitly requested. Do not execute real automation merely to check syntax.
- Treat `f.fast` as live runtime-owned environment context, not an invocation
  snapshot or writable application settings. Verify actual writers/accessors,
  not only declarations/JSDoc, for window, clipboard and URL lifetimes. Capture
  needed invocation values explicitly and re-check the target before effects;
  route details to [current state](docs/reference/core-ui.md#current-state-is-observational).
  Keep internal cache/query bookkeeping out of the public authoring API; preserve
  the documented `clipboard-cmd` exact-match hook `f.fast.hasPerfectMatch = true`
  rather than classifying every `f.fast` assignment as unsupported.
- Documentation must distinguish source inspection, offline checks and actual
  Windows-host execution. Do not claim the latter from the former.

## Function-key mapping

- Use F24/F23/F22/F21/F20/F19 for the former F13/F14/F15/F16/F17/F18 roles; mouse search is F18 and mouse mode is F17. Right Alt uses F23, emits F21 on a single click and F11 on a double click. Ctrl+F23 retains Host-only restart.
- The [application mapping and compatibility guide](docs/reference/key-script.md#fastgoto-application-mapping) records the stable internal names and system-map boundary. In particular, `f.isRunningF13`, `EnableShiftF13Shortcuts` and `OpenByAltF13` remain compatibility identifiers for new F24 behavior.
- Hotkey filename changes keep each script ID and require simultaneous import/reference updates. Prepare outside watched roots; do not expose partial renames to an active watcher or claim a cross-project atomic edit.

