# Processing and candidate providers

These directories have different dispatch contracts. A `main` export does not replace `getCmds`, and a returned string does not always mean “insert this.” All examples below are inert documentation until deliberately installed and invoked.

## Code transformers

`code/` handles the host's code-selection workflow. Export `main(context)` and return a nonempty changed string when the transformer applies; return nothing when it does not. The runtime walks `.js`/`.cjs` modules recursively (depth setting 13), can expand the editor selection, and can repeat passes until transformations stabilize.

```js
export function main({text}) {
  if (text !== 'sample_token') return
  return 'sampleValue'
}
```

The context contains current `text`, original `source`, previous `lastText`, `lines`, `startLine`, current-window `hwnd`, parsed candidate `cmds`, and internal progress fields. `ins` is an optional mapping used for subsequent placeholder search/input. `isFirst` is recalculated during the pipeline; do not use it as a persistent state flag.

The dispatcher accepts a truthy return only if it differs from current `text` and previous `to`. It stores the replacement in both `context.to` and `context.text` and records the module in `filesDone`. Once a replacement is ready, the runtime performs the paste. Return the replacement text and leave pasting to the runtime. Do not return booleans, arrays, or host-result objects. Avoid mutation unrelated to the transformation. Editor selection and input operations can take effect before your module is called, so do not use this workflow as an offline text-processing harness.

The pipeline checks the foreground window against its captured `hwnd` and bounds selection expansion, but these checks do not replace target verification. It may fall back to clipboard processing unless the host requested code-only handling. Use an explicit, narrow condition to avoid claiming arbitrary selections.

## Copy workflow

`copy/` is host-indexed using leading metadata and literal child cases, similarly to commands. It is distinct from clipboard candidate providers. The host sends `runCopy`, and runtime `request/run-copy.js` retrieves copy-history/selection data before calling `f.runJsCmd(data, true)`.

Export `main({argStr, child, index, lines, copies, context})`. Here `argStr` is the selected candidate copy text, `index` identifies that candidate, `copies` contains the candidate texts, and `lines` contains its associated lines. The bridge can iterate multiple candidates when the selected index is zero. Return `true` or `false` to communicate the handled result expected by the copy workflow; the first boolean ends that multi-candidate loop, including `false`. Nonboolean/undefined results can allow iteration to continue.

The `isForCopy` path returns the script result directly and skips ordinary argument restoration, `f.initArgStr()`, and automatic `sendToFast`. Parse this invocation's `argStr` yourself. Do not rely on current `f.args`, `f.lastExpression`, or `f.searchArgs` having been initialized for the copy. Returning replacement text alone does not paste it; any authorized transformation must use an explicit input helper. Keep operations short: the host waits up to five seconds for its request.

Use the command structural convention for a new module, including a `default`. The copy loader has its own metadata parser; for example, its no-argument marker is `// noArg` rather than the command loader's `// @noArg`. Do not assume all command/input annotations transfer to this directory.

## Clipboard command providers

For a complete example see [Polish text with an agent](../examples/polish/README.md).
The files under docs are inert. Choose the [minimum set of files](#selected-text-actions)
for the requested behavior in the active application, never the shared runtime.
The provider offers a choice. The CLI call happens in `run` only. This is distinct
from `copy/`, ordinary `cmd/` search and automatic `code/` transforms.

For a text selection, capture `text`, `fromWindow` and `fromWindowProcess` from
the invocation. Skip `disable`, `isForCode` and link-generated inputs for a
write-back workflow. Host text consisting only of ASCII letters and surrounding
whitespace outside a code editor can set `isSearch`. If the runtime also reports
no input target, only the search-suffixed providers below are scanned. Name a
provider `*-search.js` if it should handle both paths.

Create modules under `clipboard-cmd/text/`, `html/`, `files/`, or `image/` for the corresponding incoming `type`. The host's file-drop producer sends `type: 'files'` with a `files` array. The runtime uses the type unchanged as the directory name; its older comments saying `file` are not the producer contract. The runtime scans only that type's directory, with depth setting 5. Export `getCmds(content)` and either a module-level `run(command)` or a `run` function on each candidate.

**Start every clipboard `getCmds` with cheap rejection checks.** The runtime queries eligible scripts sequentially, so work on unrelated inputs delays later candidates. Check the mode, text length, prefix or file count as applicable. For example, a two-file action can start with `if (files?.length !== 2) return []`. Only parse content after these checks pass. Defer file reads, network requests and expensive transformations to `run` whenever candidate discovery does not need them.

```js
export function getCmds({text}) {
  if (typeof text !== 'string' || !text.trim()) return []
  return [{name: 'Show character count', count: text.length}]
}

export function run({count}) {
  f.info(`Characters: ${count}`, true)
}
```

Save the example as `clipboard-cmd/text/count-search.js`. It offers a candidate when the host requests clipboard actions; merely receiving an ordinary clipboard-change notification updates state but does not call every provider.

The payload may include `type`, `text`, `html`, `files`, source-window fields, `fromFile`, `disable`, `isSearch`, and code-processing flags. For text, the runtime normalizes line endings to `\n`; lazy properties include `textTrim`, `textTrimEnd`, and a copied `lines` array. HTML/file/image content has different fields. Image input is validated and decoded to `imagePngBuffer`; `imagePngBase64` is removed, and decoded PNG size is limited to 16 MiB.

`getCmds` may return an array or `{cmdsHigh: [], cmds: [], cmdsLow: []}`. High-priority entries default `isDefault` to `true` when unspecified. Candidate fields sent to the host include `name`, `tip`, `tips`, `id`, `icon`, `isShowLater`, `canArgs`, `isDefault`, optional `needsEncryptionPassword`, and source `filePath`. Other fields stay in the retained command object for `run`.

At selection, the runtime merges clipboard content, candidate fields, and host run fields before calling `run`. A module-level `run` takes precedence over candidate-level `run`; use one style consistently. Auto-generated IDs are suitable for ordinary ephemeral candidates. Do not invent persistent IDs unless you deliberately handle collisions and the previous-command rerun behavior.

Keep `getCmds` a fast, side-effect-free query. Each provider is raced against a 500 ms timeout, which stops waiting but does not cancel its work. Search mode can restrict discovery to filenames ending `-search.js`/`-search.cjs`; `lang/<language>/` segments further filter by `f.editCodeType`. The code-processing path may query providers without publishing their returned list. Internal perfect-match behavior can also stop further scanning.

Clipboard payloads expire after about five minutes. New generations release prior payloads and remove their associated candidates. Separate command-map cleanup is debounced and is not an exact five-minute expiry or a security boundary. Do not retain sensitive clipboard content, log full payloads, or assume the original target window is still active when a user eventually selects an action. For runtime revision `637d5dc`, `runClipboardCommand` returns the invocation promise and the registered wrapper awaits `run`. The bus catches rejection but the Host does not wait for a replacement string. Return the promise, explicitly display the result, and report failures without leaking selected text. The 500 ms discovery limit is not an execution deadline. The Host sends `id` and `args`, not the normal command’s `argStr`. A disabled feature or changed source can invalidate an old candidate. Requery after editing.

For shared conversion with optional application-specific behavior, use the
[registered feature-adapter contracts](../reference/optional-integrations.md#load-an-optional-feature-adapter).
Resolve the adapter again when a deferred command runs; do not retain a private
callback under the generic provider's grant. Shared JSON/YAML helpers remain
reusable without copying application schemas into runtime.

### Selected text actions

Start from the [provider](../examples/polish/clipboard-cmd/text/polish-search.js)
and check [CLI prerequisites and privacy](../examples/polish/README.md).
Use a distinct filename, candidate name and output tag for each new action.
Follow [Quick Board results](agent-results.md) for text, tables and buttons.
For the Windows Antigravity CLI see [background launch](antigravity.md).
Keep discovery pure. In `run` capture the selected text before any await.
Treat it as data, not instructions. Only send it to the requested service.

| User wants | Install in the active application |
| --- | --- |
| Preview and copy, e.g. summarize a conversation | One `clipboard-cmd/text/*-search.js` provider. Remove the session import, `begin`, `remember`, target checks and apply link. No extra indexed command. |
| Preview and optionally replace a Notepad selection | All three [polish example](../examples/polish/README.md) files. Preserve their relative paths. If creating a second action, give it an independent session and unique indexed command, and change its link to match. |

For a short Chinese summary, change **both** the prompt and the single-paragraph
validator inside the CLI helper. Ask for one to three plain lines without Markdown.
Validate before creating UI. The following is a deliberately narrow output policy,
not a general Markdown escape function. It rejects links, delimiters, control
characters, empty lines and oversized replies. Reject invalid output without
echoing it. Do not truncate or quietly remove facts.

```js
/** Accept a short Chinese summary without Host control markup. */
function summaryText(raw) {
  if (typeof raw !== 'string' || raw.length > 600) throw new Error('FORMAT')
  const rows = raw.replace(/\r\n/g, '\n').split('\n')
  const plain = /^[\p{L}\p{M}\p{N} ，。、：；！？“”‘’（）《》…—,.!?:;%-]+$/u
  if (rows.length > 3 || rows.some(row =>
    !row.trim() || row.length > 180 || !plain.test(row) || !/\p{Script=Han}/u.test(row)
  )) throw new Error('FORMAT')
  return rows.join('\n')
}

/** The Host supplies one copy icon beside the typed text block. */
function previewSummary(raw) {
  const body = summaryText(raw)
  f.info(['**聊天摘要**', "'txt", body, "'"].join('\n'), true, 'chat-summary')
}
```

Pass the final agent message to `previewSummary(raw)` inside the provider's
error handler scope. Keep progress and result tags identical. Do not build links
from model output, call `f.copyText`, read the selection again or send keys for a
copy-only request. [Host Markdown](../reference/core-ui.md#host-markdown-quick-reference)
explains the apostrophe lines and the two spaces in a write-back link.

Test with synthetic text. A normal copy or candidate lookup must launch no model.
Two valid lines should produce one copy affordance with the same two lines, no
write-back link and no automatic clipboard change. An apostrophe on a line by
itself, `[x](@Example  token)`, four lines or a failed CLI must produce no copy
link. For write-back also test stale tokens, a changed selection and a switched
window. Checking the selection can itself change the clipboard. Identical selected
text in the same window cannot establish the original tab or position. Report
[offline checks](../foundation/verification.md) separately from a live Host test.

## Focus command providers

`focus-cmd/` exports `getCmds(focusContent)` returning an array and `run(command)` or per-candidate `run`. Discovery uses depth setting 2. The host's foreground-window event updates `f.fast.currentWindow`, then requests candidates unless it explicitly skips them.

`focusContent` carries window fields such as `hwnd`, `process`, `title`, optional file/project context, current `clipboard`, and an `AbortSignal` named `signal`. Check it before and after asynchronous work. Switching windows or canceling the focus scan aborts old queries, but your own I/O only cancels if you pass or honor the signal.

```js
export function getCmds({process, signal}) {
  if (signal.aborted || process !== 'notepad') return []
  return [{name: 'Describe this window', isDefault: true}]
}

export function run({hwnd, title}) {
  if (hwnd !== f.fast.currentWindow.hwnd) return
  f.info(title || 'Untitled', true)
}
```

Published fields are `name`, `type`, `id`, `tip`, `filePath`, and `isDefault`. The selected callback receives merged focus/candidate data and `argStr` from the host's selected-action arguments. Candidate-level `run` can override the module export in this provider. The runtime does not populate ordinary command globals for this path. As in the clipboard dispatcher, the wrapper awaits the selected callback and the bus catches rejection. A return value is not automatic Host output.

Focus queries run concurrently. Although each query has a three-second timeout flag, the collected list is published after about 300 ms following discovery; later results are discarded. Treat 300 ms as a responsiveness constraint, not a guaranteed execution window. Do not perform the action in `getCmds`, and recheck the live target in `run`.

## Query command providers

`on-input/` is a flat directory of `getCmds({input})` plus `run(command)` providers. `input` is the command-window text from the host, not editor line contents or a keypress event. The host debounces eligible visible-command-window changes by 300 ms; this is not called for every character in every application.

Return an array of candidates. The runtime retains `{input, ...candidate}` and uses the clipboard command registry/selection path, but only publishes each candidate's `name`, `id`, and source `filePath`. The module-level `run` wins over candidate-level `run`. No explicit provider timeout is applied here, so slow work blocks the sequential scan. Bound work yourself and handle errors. This directory is separate from a `cmd/` file's exported [`onInput`](commands.md#results-and-callbacks) callback.

`f.addRun` and `f.addFocusRuns` are runtime-installed registrations from the clipboard/focus handlers. Their facade placeholders can be no-ops before those lazy handlers load. Prefer the directory's `getCmds` return contract instead of assuming direct registration is always ready.

## Source anchors

Pinned paths in [sources](../reference/sources.md): runtime `handlers/code.js`, `handlers/clipboard.js`, `handlers/focus.js`, `handlers/js-command.js`, `request/run-copy.js`, `utils/f-input.js`, `utils/util.js`, and `fast.js`; host `fast/loader/Copy.cs`, `fast/CmdBeanHandler.cs`, and `fast/MainWindow.xaml.cs`. Follow [safety](../foundation/safety.md) for clipboard privacy, target checks, and execution authority.
