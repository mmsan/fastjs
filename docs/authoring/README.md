# Choose an entrypoint

Put application scripts directly in a functional directory. Use `.js` ESM and named exports. Do not add another `my/` layer or copy shared runtime infrastructure into this template.

For agent output, prefer [a copyable draft or a comparison table](agent-results.md).
For Windows Antigravity jobs, use [the native background launch pattern](antigravity.md).

Read only the page for the trigger you are implementing:

| Intent | Directory and contract | Read |
| --- | --- | --- |
| Run a searchable command | `cmd/`: `main(options)` | [Commands](commands.md) |
| Run a keyboard shortcut | `hotkey/`: `main({context, child})` | [Commands](commands.md#hotkey-scripts) |
| Expand editor input | `input/`: `main(options)`, explicit input API | [Input](input.md) |
| Transform an editor selection | `code/`: `main(context)` returns replacement text | [Processing](processing.md#code-transformers) |
| Handle the host's copy workflow | `copy/`: `main(options)` returns a handled boolean | [Processing](processing.md#copy-workflow) |
| Offer clipboard actions | `clipboard-cmd/<type>/`: `getCmds(content)` and `run(command)` | [Processing](processing.md#clipboard-command-providers) · [Selection actions](processing.md#selected-text-actions) |
| Offer foreground-window actions | `focus-cmd/`: `getCmds(context)` and `run(command)` | [Processing](processing.md#focus-command-providers) |
| Offer command-window query actions | `on-input/`: `getCmds({input})` and `run(command)` | [Processing](processing.md#query-command-providers) |
| Receive an HTTP request | `api/`: `main(body)` | [Triggers](triggers.md#http-api) |
| Answer a host request | `request/`: `main({id, type, data, context})` | [Triggers](triggers.md#host-request-handlers) |
| Run a periodic check | `timer/`: `main()` | [Triggers](triggers.md#timers) |
| Initialize a Node process | `node-init/`: `main({})` | [Triggers](triggers.md#node-initialization) |
| Handle Windows autorun startup | `system-init/`: command-style `main(options)` | [Triggers](triggers.md#system-initialization) |
| Receive a browser socket message | `socket-browser/`: `onMessage(message, socket)` | [Triggers](triggers.md#browser-socket-handlers) |
| Observe an approved file or directory | `watch/`: `watchPath`, `run(event)` | [Triggers](triggers.md#file-watchers) |

Start with [runtime boundaries](../foundation/runtime.md) and [safety](../foundation/safety.md) if the execution environment is unfamiliar. Use the [API catalog](../reference/catalog.md) to find helpers, then verify their signatures. Input APIs and the separate key-script language are covered by [input automation](../reference/input-automation.md).

These are pinned source contracts, not proof that a particular user's host, editor bridge, extension, or permission is available. See [source provenance](../reference/sources.md). Examples on these pages are documentation, not scripts to execute during verification.

For any entrypoint with personal values or reusable settings, also read
[script configuration](configuration.md). It covers stable identity, local
overrides, sensitive fields, localization and conversion into shared features.
