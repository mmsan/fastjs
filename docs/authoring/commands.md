# Commands and hotkeys

## Ordinary command shape

Save application commands under `cmd/`. The host scans script source to build its catalog; the Node runtime imports the selected file and calls its named `main` export.

```js
/// inspect-text
// @tip Enter text to inspect
export function main({child, argStr, context}) {
  switch (child) {
    case 'length':
      return `Length: ${argStr.length}`
    default:
      return `Text: ${argStr || '(empty)'}`
  }
}
```

Search for `inspect-text` in the host command window and select the main or `length` entry. The host passes the selected branch and argument text to the dispatcher. This example has no command-line interface. A string returned by the dispatcher becomes an informational result and is not inserted into the editor.

Keep this repository's `switch (child)` and `default` convention even for a single operation. Keep named `function main(...)`, ordinary line breaks, literal string `case` labels, and consistent case indentation. The host is a line/regex scanner, not a JavaScript AST parser: a valid arrow function, computed branch, or compressed switch is not necessarily indexable. A `default` containing only `break` intentionally leaves no parent candidate when child cases exist.

The host scans `cmd/`, `input/`, `copy/`, and `hotkey/` recursively and recognizes `.js`, `.cjs`, and `.mjs`. Runtime directory-driven handlers generally recognize only `.js` and `.cjs`; use `.js` ESM consistently. File discovery does not make invalid module syntax executable, and a `.cjs` file cannot simply contain ESM `export` syntax.

## Host metadata

Put file metadata in leading `//` comments before imports or executable code, and branch metadata after its `case` before the first statement. For `@i18n`, blank lines and other metadata may intervene as described below. Preserve existing metadata when editing.

| Syntax | Contract for ordinary commands |
| --- | --- |
| `/// inspect-text` | Searchable source name; otherwise `cmd/` uses a path-derived name |
| `// @tip Enter text` | Parameter hint; does not validate input or independently enable arguments |
| `// @noArg` | Explicitly marks a command as not accepting arguments |
| `// @canArgOld` | Enables restoring a previous nonempty argument on an empty invocation |
| `// >> ^notepad$` | Host process/window scope; ordinary-command matching uses a regular expression |
| `// >>> draft\.txt` | Positive title expression; known language aliases can be expanded by the host |
| `// !>>> archive` | Negative title expression |
| `// @cron 0 9 * * *` | Host-managed literal schedule; see [timers](triggers.md#timers), and obtain authorization before adding one |
| `// @cron ${schedule}` | Exact reference to one declared scalar `string`/`text` configuration field; see [configurable schedules](configuration.md#configure-an-existing-cron-schedule) |

These are host regular-expression strings, not JavaScript `/pattern/g` literals. Check actual process names and titles. Metadata filters help discovery; they do not enforce security or guarantee a particular rank. Validate the input and actual target again before acting.

Branches inherit file metadata, with field-specific replacements. In `cmd/` and `input/`, a branch process override can clear a still-inherited positive title condition; it does not automatically clear a negative title condition. Put a single process override before branch title overrides. Avoid relying on stacked empty cases to propagate complex metadata.

The ordinary-command scanner infers argument capability when known argument identifiers such as `argStr`, `args`, or `lastExpression` appear on more than one scanned line. Mentioning `argStr` in the function signature and using it in the body is a clear pattern. Do not rely on `@tip` for this inference. Input-only metadata is described in [input authoring](input.md#input-metadata).

New functional scripts may omit `@id`; the Host supplies it when managed storage,
a meaningful configuration save or confirmed package export first requires it.
When copying an example to create a different feature, remove the copy's ID.
Preserve an existing feature's ID through edits and renames. A written
`// @id <base62>` belongs in the leading comment block beneath the first command header and uses
the UUID's 22-character Base62 representation without `@idEncoding`. Declaration-local configuration
and adjacent YAML labels are covered in [script configuration](configuration.md).
Do not add an `@name` duplicating `///` or use a content hash as an authorization
identity.

## Localized command titles

For a static `cmd/` or `input/` title with an adjacent `.i18n.yml`, place `// @i18n ID` in its `///` parent header or `case` label’s own initial metadata block, before its first actual logic. It may be interleaved with `// >>`, `// >>>`, other comments, and blank lines. It does not inherit across cases, bodies, or a subsequent `///` header and is separate from feature `@id`:

```js
/// title
// @i18n parentId
// ...
case '耗时':
  // @i18n elapsedTime
```

Use `cmd.ID` for the pure localized title and the same ID for `@tip`, `@tips`, and `@desc`. Supply all eight supported locales using the source as the default-locale fallback. An ID is one non-whitespace token except `__proto__`, `prototype`, and `constructor`. Preserve existing IDs; prefer stable English lowerCamelCase for new IDs, distinct for distinct titles (exact whitespace-sensitive selector variants may have different IDs; do not trim their identities or force them to share one). Do not prepend IDs to names, children, or search text. Preserve real English API words, aliases, numbered grammar, priority symbols, and the exact source execution selector. Legacy external/private scripts without metadata retain first-token fallback; C# Tool commands retain their first-token rule.

For runtime scripts that already declare `commandOptions`, English option keywords
remain available alongside the active language. This matching is local to each
explicit option map; it does not rewrite queries or change execution selectors.

## Invocation object and shared state

`handlers/js-command.js` builds a proxied object from the host message, overrides `context`, `child`, and `argStr`, then executes `await main.call(options, options)`. A normal function's `this` is the same proxied object. Missing or null properties read as `''`, not `undefined`; destructuring defaults may therefore not run. Validate optional objects before using them.

| Field | Meaning |
| --- | --- |
| `argStr` | Host `arguments`, normalized to `''`; may be restored by `@canArgOld` |
| `child` | Selected source branch string; use the full literal in the switch |
| `context` | The current `f.fast.currentWindow` object at dispatch; fields depend on the host/bridge |
| `search`, `cmdStr`, `argStrEnd` | Query text, full command text, and text after the input command, when supplied |
| `clipboard` | Optional host clipboard payload, not a guarantee of selected text |
| `d`, `d2`, `ds`, `has0` ... `has29`, `hasIndex` | Host-parsed numeric and keyword matches; not extra positional arguments |
| `isJsCmd`, `isAuto`, `isFromClick`, `typeEvent` | Invocation flags; do not infer permission from them |

The dispatcher also sets `f.argStr`, `f.child`, `f.context`, `f.search`, numeric/keyword state, and derived input state. These are mutable process-wide fields. Prefer invocation arguments, and snapshot any global values needed across `await`; another command can overwrite them. `context` is the window object selected at dispatch, not a frozen deep copy: foreground changes can replace the live object, while geometry/path updates can mutate the retained object. Copy needed primitive fields before awaiting; copy nested arrays/objects explicitly rather than assuming a shallow spread freezes them. Keep this per-invocation snapshot distinct from [live environment context](../reference/core-ui.md#current-state-is-observational), then re-check the target before acting. Only read fields you checked, such as `process`, `title`, `hwnd`, `filePath`, or `dir`.

`@canArgOld` stores successful nonempty arguments in memory and `f.db` under a file-and-child key. Empty or whitespace input can revive a previous value. Never enable it for passwords, tokens, confidential payloads, or actions where stale arguments would be dangerous.

## Results and callbacks

- Return a string for a simple informational result. Internally it is normalized to `{type: 'info', content: text}` by `sendToFast`.
- Return a supported host result object only after checking its specific shape in the [catalog](../reference/catalog.md). An arbitrary object is not a display contract.
- Use `f.info(text, true)` for an explicit message, then return nothing to avoid duplicate output.
- Falsy returns produce no result. `true` is not a generic success/display response for ordinary commands. Booleans have a different meaning in the [copy workflow](processing.md#copy-workflow).
- Use `async` and await the work whose completion matters. The dispatcher catches errors and logs them visibly. A resolved input helper or message submission is not evidence that the intended external change happened.

Optional command-window callbacks belong after `main`:

```js
export function onSelected({child}) {
  f.info(`Selected: ${child || 'main'}`)
}

export function onInput({argStr}) {
  f.info(`Argument length: ${argStr.length}`)
}
```

The host invokes `onSelected` when a JS command is selected and `onInput` when its argument input changes, with a 300 ms debounce for the latter. They reuse the command dispatcher; when `typeEvent` is set, the runtime selects that named export and assigns `search = arguments`. Missing exports are ignored. Keep these callbacks read-only and fast: selection or typing is not consent to run the command. The `on-input/` provider directory is a [different contract](processing.md#query-command-providers).

## Hotkey scripts

The host indexes `hotkey/` itself. `f.sendHotkeyToFast()` is a no-op in the pinned runtime, not a registration API. A filename such as `ctrl+shift+f9.js` can name a chord; `switch (child)` branches can scope it to processes:

```js
// @tip Show the current window title
export function main({child, context}) {
  switch (child) {
    case 'notepad':
      f.info(context.title || 'Untitled', true)
      break
    default:
      break
  }
}
```

For this pattern, save the example as `hotkey/ctrl+shift+f9.js`. The named branch limits the chord to that process. Adding an active default can introduce a wildcard fallback; do not do that accidentally. Hotkey process scopes use host names and `|` lists, not the ordinary-command regex convention. The alternative pattern uses a process-scoped file and chord strings as cases; avoid mixing both styles. Exact `FastGoTo` process scope is routed to the host window's shortcut handling. F12 is rejected as reserved by the host.

Execution goes through `request/run-js-hotkey.js`, which calls `main` with a proxied `{context, child}` and ignores its return value. It does not run normal `initArgStr` or populate fresh command argument globals. Use `f.info` or explicit, authorized action helpers; do not assume `argStr`, `f.args`, `d`, or clipboard state belongs to this shortcut. Keep asynchronous work bounded: the host's request wait is six seconds.

Hotkeys can override normal application behavior. Before registering or exercising one, confirm its intended scope and check for conflicts. Do not exercise hotkeys merely to validate documentation.

## Source anchors

Pinned paths in [sources](../reference/sources.md): host `fast/loader/Js.cs`, `Input.cs`, `HotkeyCmd.cs`, `fast/CmdBeanHandler.cs`, and `fast/MainWindow.xaml.cs`; runtime `handlers/js-command.js`, `request/run-js-hotkey.js`, `utils/f-input-commands.js`, `utils/f-command-state.js`, `utils/f-message.js`, and `utils/f-network.js`. See [runtime lifecycle](../foundation/runtime.md) before relying on hot reload or top-level initialization.

