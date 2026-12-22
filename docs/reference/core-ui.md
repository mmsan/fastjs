# Core state, UI, and native requests

## Current state is observational

`f.fast` is live, runtime-owned environment context, not a frozen invocation
snapshot. Read observations; do not assign fields to simulate host/bridge state.
This contract is source-checked at the [environment-context pin](sources.md#environment-context-update).

| Field | Observed meaning and limits |
| --- | --- |
| `currentWindow` | Foreground observation: `title`, `process`, `hwnd`, `className`, `x`, `y`, `width`, `height`; optional `filePath`/`dir` can be enriched by an editor bridge. Startup defaults do not guarantee every later payload has all fields. |
| `currentWindow.monitor`, `currentWindow.screens` | Nearest display or `null`, and display list or `[]` when unavailable; these fields may be absent before initialization. Display records include `name`, `primary`, `dpi`, `x`/`y`/`width`/`height` and `workX`/`workY`/`workWidth`/`workHeight`; see the [complete nested-field reference](#nested-context-fields); desktop bounds are physical pixels, and DPI 96 means 100%. Do not confuse these with browser CSS coordinates. |
| `lastWindow`, `windows` | Previous foreground object (possibly absent before observation; not necessarily a different handle) and recently observed windows keyed by handle. These are observations, not a live enumeration or proof a handle still exists. Old entries are pruned on foreground updates; not a durable history. |
| `clipboard` | Current clipboard payload; `type` (singular) identifies the reported kind. Check `text`, `html`, `files`, `imagePngBuffer`, `time` and origin metadata for presence/type before use. `types` is a legacy startup field, not the current discriminator. |
| `currentUrl` | Synchronous string accessor: a matching, recent Host-confirmed browser URL, otherwise `''`. Reading does not query the browser. See [URL cache](#browser-url-cache). |
| `currentUrlTime` | Read-only Unix milliseconds of the valid URL observation, otherwise `0`; not a `Date` or a permanent last-success timestamp. |
| `path`, `pythonExe`, `version`, `handshakeTime` | Host handshake information: executable path (filled only while unset), optional Python path, host version and latest local handshake `Date`. Unset/startup values are possible; these do not prove a service or editor plugin is healthy. |

Startup rebuilds the state object and may restore a previously stored window;
declaration defaults are not a guarantee of a fresh or complete runtime value.
Foreground updates replace `currentWindow` and set `lastWindow`. Matching-handle
geometry updates mutate the current object's position, size, monitor and screens
without rerunning foreground handlers. Editor observations can also update path
fields; cached paths do not establish freshness or file existence. Keeping `const window = f.fast.currentWindow` does not freeze those values.
`currentWindow.clipboard` is window-associated context, not the authoritative
current clipboard payload; use the applicable entrypoint contract or
`f.fast.clipboard` for that observation.

Clipboard replacement releases `text`, `html` and `imagePngBuffer` from the old
payload object. After five minutes the active payload expires to `{}` and the
same fields are released. Retaining an object reference is therefore not a
stable content snapshot. Copy only data needed for authorized work (for example,
a string, a copied files array or `Buffer.from(buffer)`), avoid logging sensitive
contents, and do not treat cached clipboard text as selected text.

`lastaWindow` is a legacy startup placeholder, not the previous-window API.
Query bookkeeping, underscore-prefixed fields and URL cache helpers are runtime
internals, not supported writable script configuration.

One specific workflow hook is writable: a `clipboard-cmd` handler that directly
handles the selected edit sets `f.fast.hasPerfectMatch = true` after confirming
applicability, before scheduling or performing its input. Do not debounce this
notification: it suppresses ordinary follow-up clipboard results that could
otherwise open the command window and take focus. This is not a general-purpose
state flag or permission check. The getter is true only while clipboard editing
is enabled and the match is less than 1800 ms old; a truthy assignment records
the match and notifies the Host only when editing is enabled, while assigning
false resets the match timestamp. Use the documented hook rather than writing
`editable`, `_perfectMatchTime`, `_perfectMatchSent` or query/cache internals.

Command fields such as `f.child`, `f.argStr`, `f.context`, `f.d`, `f.d2`, `f.ds`,
and indexed `has*`/`ds*` values are populated by dispatch and shared. Prefer the
entrypoint's arguments, then explicitly capture needed values before awaiting:

```js
/// inspect-context
// @tip Inspect the invocation window without changing it
export function main({child, context}) {
  switch (child) {
    default: {
      const snapshot = {
        hwnd: typeof context?.hwnd === 'string' ? context.hwnd : '',
        process: typeof context?.process === 'string' ? context.process : '',
        title: typeof context?.title === 'string' ? context.title : '',
      }
      return snapshot.process ? 'Window context captured.' : 'Window context unavailable.'
    }
  }
}
```

This local object holds fixed primitive values captured from the supplied context. It does not
freeze the environment or authorize later input. Before a consequential action,
re-read live state and re-check target identity, focus and operation-specific
preconditions. Do not rely on a matching process/title alone.

### Nested context fields

The tables use full access paths for lookup and completion. `Window`, `Screen`, and `Clipboard` are shorthand for object shapes in this reference, not classes to import. Types describe values **when the field exists**. Startup rebuilding, restored records, and different message entry points can leave fields absent (`undefined`); check even when a declaration has a default. Reading context requires no extra JS module.

| Path | Type / contents |
| --- | --- |
| `f.fast.currentWindow` | `Window`; current window record, detailed below |
| `f.fast.lastWindow` | `Window` / `null` / `undefined`; previous window object, with the same fields |
| `f.fast.windows[hwnd]` | `Window` / `undefined`; keyed by string handle, not an array for enumerating every system window |
| `f.fast.lastaWindow` | Partial `Window`; legacy startup `title/process/dir` strings, not `lastWindow` |
| `f.fast.clipboard` | `Clipboard`; see the clipboard table; may become `{}` after expiry |
| `f.fast.clipboardQuery` | Object / `undefined`; internal command-query state with no supported public nested-field contract |
| `f.fast.editable` | `boolean` / `undefined`; whether clipboard-command editing is enabled, not proof that system focus accepts input |
| `f.fast.hasPerfectMatch` | Boolean accessor; specialized exact-match hook, with lifetime and write limits described above |
| `f.fast.currentUrl` | `string`; `''` without a valid cache; see the current URL cache |
| `f.fast.currentUrlTime` | `number`; Unix milliseconds, or `0` without a valid cache |
| `f.fast.path` / `f.fast.version` | `string` / `null` / `undefined`; Host path and version |
| `f.fast.pythonExe` | `string` / `undefined`; Python path supplied by the handshake |
| `f.fast.handshakeTime` | `Date` / `null` / `undefined`; local time the handshake was received |

#### Window fields

The `currentWindow` prefix below also applies to an existing `lastWindow`, `windows[hwnd]`, or `currentWindow.lastFocusContent`. The latter references the previous object, not an indefinitely traversable history chain: a new focus message removes the previous object's old `lastFocusContent`.

| Full path | Type | Meaning / limits |
| --- | --- | --- |
| `f.fast.currentWindow.title` | `string` | Window title; may be empty; not the window body text |
| `f.fast.currentWindow.process` | `string` | Process name without `.exe`; not a PID or absolute executable path |
| `f.fast.currentWindow.hwnd` | `string` | Windows handle as text; not an array index or proof the window still exists |
| `f.fast.currentWindow.className` | `string` | Host-reported window class, not a page CSS class |
| `f.fast.currentWindow.dir` | `string` / `null` | Directory supplied by Explorer or an editor; may be empty or unavailable |
| `f.fast.currentWindow.filePath` | `string` | Optional cached editor file path; no guarantee the file exists or is still being edited |
| `f.fast.currentWindow.x` | `number` | Window outer-frame left coordinate from GetWindowRect in PhysicalDpiScope, in physical desktop pixels; not client-area, monitor-relative, or CSS coordinates |
| `f.fast.currentWindow.y` | `number` | Window outer-frame top coordinate in physical desktop pixels; may be negative on multiple displays; not client-area or monitor-relative coordinates |
| `f.fast.currentWindow.width` | `number` | Window outer-frame width from GetWindowRect in physical pixels, not client-area width or `monitor.width` |
| `f.fast.currentWindow.height` | `number` | Window outer-frame height from GetWindowRect in physical pixels, not client-area height or `monitor.height` |
| `f.fast.currentWindow.monitor` | `Screen` / `null` | Nearest display; fields below; may also be absent at startup |
| `f.fast.currentWindow.screens` | `Screen[]` | Display list; each `screens[i]` has the same fields as `monitor`; may be empty or absent |
| `f.fast.currentWindow.clipboard` | `Clipboard` / `string` / `null` | Clipboard object attached during focus processing; may initially be `''`; check for an object before reading fields |
| `f.fast.currentWindow.isNew` | `boolean` | The handle was absent from both the current and previous scan caches; a newly observed window, not an OS window-creation event |
| `f.fast.currentWindow.isScreenFull` | `boolean` | Whether the outer frame’s left, top, width, and height each differ from the monitor bounds by less than 2 physical pixels; not maximized state. Geometry updates delete the old value; absence is not a definite `false` |
| `f.fast.currentWindow.skipFocusCommands` | `boolean` | Skips createFocusCmd only, without preventing window-state updates; not a script-editable setting |
| `f.fast.currentWindow.signal` | `AbortSignal` | Optional runtime-attached read-only implementation detail for focus-scan cancellation; not a stable authoring API; may be absent before focus processing |
| `f.fast.currentWindow.signal.aborted` | `boolean` | Read-only observation of whether that scan was cancelled, not whether the OS window closed; not a substitute for checking the target |
| `f.fast.currentWindow.lastFocusContent` | `Window` | Optional previous window object; may reference the same object as `lastWindow` |

<a id="monitor-fields"></a>

#### Display fields

`monitor` is an object, not a display number. Each `f.fast.currentWindow.screens[i]` has **the same 11 fields**. For example, use `screens[0]?.workWidth`, but do not assume element 0 is primary; find it using `primary`. There are no additional `bounds`, `workArea`, `resolution`, or `scale` child objects.

Host captures display geometry inside PhysicalDpiScope, using MonitorFromWindow(hwnd, MONITOR_DEFAULTTONEAREST) for the current display and EnumDisplayMonitors/GetMonitorInfo for display records. `monitor` and a `screens[i]` entry may reference the same object. DPI is `96 * GetEffectiveScaleForMonitor(...)`; a failed DPI query falls back to scale 1, so `dpi === 96` can be a fallback, not proof that 96 DPI was successfully measured.

| Full path | Type | Meaning / units |
| --- | --- | --- |
| `f.fast.currentWindow.monitor.name` | `string` | Windows display-device name, not a user nickname or stable hardware serial number |
| `f.fast.currentWindow.monitor.primary` | `boolean` | Whether this is the primary display, distinct from whether the window is currently on it |
| `f.fast.currentWindow.monitor.dpi` | `number` | Windows effective DPI; 96 = 100%, 192 = 200%; `dpi / 96` expresses the ratio, not physical size or a guaranteed CSS-pixel conversion |
| `f.fast.currentWindow.monitor.x` | `number` | Display's left desktop coordinate, in physical pixels; may be negative |
| `f.fast.currentWindow.monitor.y` | `number` | Display's top desktop coordinate, in physical pixels; may be negative |
| `f.fast.currentWindow.monitor.width` | `number` | Full display width in physical pixels; right edge is `x + width` |
| `f.fast.currentWindow.monitor.height` | `number` | Full display height in physical pixels; bottom edge is `y + height` |
| `f.fast.currentWindow.monitor.workX` | `number` | Work area's **absolute desktop** left coordinate, not an offset from `monitor.x` |
| `f.fast.currentWindow.monitor.workY` | `number` | Work area's **absolute desktop** top coordinate, not an offset from `monitor.y` |
| `f.fast.currentWindow.monitor.workWidth` | `number` | Work-area width excluding taskbars and other reserved areas, in physical pixels |
| `f.fast.currentWindow.monitor.workHeight` | `number` | Work-area height excluding taskbars and other reserved areas, in physical pixels |

```js
const win = f.fast?.currentWindow
const monitor = win?.monitor
if (monitor && Number.isFinite(monitor.workWidth)) {
  f.info(`Current display work-area width: ${monitor.workWidth}px`, true)
}
const screens = Array.isArray(win?.screens) ? win.screens : []
const primary = screens.find(screen => screen?.primary === true)
const primaryDpi = primary?.dpi // undefined if unavailable; do not assume 96
```

These are the latest values received over the bridge; reading `monitor` or `screens` does not refresh system information. After a window changes displays, obtain `monitor` again from the latest `currentWindow`; a saved reference may be stale. This example neither moves windows nor reads or outputs titles, paths, or clipboard text.

#### Clipboard fields

The `f.fast.clipboard` fields below also apply to `currentWindow.clipboard` **after checking it is an object**; the two need not stay synchronized. Payload fields can be absent depending on entry point and type. Never infer a field's presence solely from `type`.

| Full path | Type | Meaning / limits |
| --- | --- | --- |
| `f.fast.clipboard.type` | `string` | Reported kind, such as `text`, `html`, `files`, or `image`; not `types` |
| `f.fast.clipboard.types` | `string` | Legacy declaration, not a MIME array or current set of types |
| `f.fast.clipboard.text` | `string` | Text content; deleted from the old object on replacement/expiry |
| `f.fast.clipboard.html` | `string` | HTML payload, not trusted HTML; deleted on replacement/expiry |
| `f.fast.clipboard.files` | `string[]` / `null` | File-path array; `files[i]` is a string, not an object with `.path/.name`; a path does not prove the file still exists |
| `f.fast.clipboard.imagePngBuffer` | Node.js `Buffer` | PNG bytes, not a path or image URL; deleted on replacement/expiry; copy only the needed Buffer to retain it |
| `f.fast.clipboard.imageName` | `string` | Image-name hint, not proof of an existing absolute file path |
| `f.fast.clipboard.id` | `string` | Source-record identifier, not security authorization or a script ID |
| `f.fast.clipboard.lastId` | `string` | ID of the previously selected command to continue; not the previous clipboard-record ID |
| `f.fast.clipboard.time` | `Date` / `string` / `null` | Source time; JSON transport may yield a string; do not assume `.getTime()` exists |
| `f.fast.clipboard.fromWindow` | `string` | Source window handle (hwnd) as a string, not a `Window` object; no `.monitor` child field |
| `f.fast.clipboard.fromWindowTitle` | `string` / `null` | Source-window title; may be empty; not a live title |
| `f.fast.clipboard.fromWindowProcess` | `string` / `null` | Source-process information; may be absent |
| `f.fast.clipboard.fromFile` | `string` / `null` | Source-file hint supplemented from the current editor file path during updates; no guarantee the file exists |
| `f.fast.clipboard.disable` | `boolean` | Disables inputCode/inputString for this clipboard-command processing and sets editable to false; not a global system-clipboard switch |
| `f.fast.clipboard.isFromLink` | `boolean` | Optional origin/processing flag, not confirmation that a URL passed a trust check |
| `f.fast.clipboard.isSearch` | `boolean` | When the current focus is not editable, filters candidates to *-search scripts; not present on every clipboard change |
| `f.fast.clipboard.isForCode` | `boolean` | Code-processing request mode; the runtime suppresses ordinary candidate results; not proof of an IDE source or a switch prohibiting IDEs |
| `f.fast.clipboard.isForCodeOnly` | `boolean` | Optional code-only processing flag; not supplied by every entry point |

`imagePngBase64` is a Host wire field: reception validates it, converts it to `imagePngBuffer`, and deletes it. It is not a public context property.

Standard-library methods on `Buffer` and `Date` are not additional FastGoTo context fields. `__getTime/__clipGeneration/__clipQuery` and `_currentUrlCache/_perfectMatchTime/_perfectMatchSent` are internal bookkeeping, not public nested configuration. Do not recursively serialize the whole context to inspect private data.

Source check: [runtime declarations](https://github.com/mmsan/fastjs-runtime/blob/03e50798800a955d8c4d234a7600fa6145320e91/utils/f-core.js), [actual writers](https://github.com/mmsan/fastjs-runtime/blob/03e50798800a955d8c4d234a7600fa6145320e91/fast.js), and [Host model](https://github.com/mmsan/fast/blob/54da99bec12c64c1fda080dff72e0b02427103cc/fast/cmds/FocusCmdContentBean.cs). This is source verification, not a Windows execution test.

[Host capture and assignment](https://github.com/mmsan/fast/blob/54da99bec12c64c1fda080dff72e0b02427103cc/fast/MainWindow.xaml.cs#L6441-L6613); [DPI fallback](https://github.com/mmsan/fast/blob/54da99bec12c64c1fda080dff72e0b02427103cc/fast/common/utils/MonitorDpiHelper.cs#L107-L111).

### Browser URL cache

`currentUrl` is nonempty only while both observation and confirmation are at most
1500 ms old and the current `chrome`/`msedge` window's handle, title and process
match the confirmed observation. Invalid, expired, mismatched or unavailable
state returns `''`; `currentUrlTime` then returns `0`. An empty value does not mean
that the browser's address is empty.

The runtime fills the cache through a Host-requested, nonce-bound background
extension observation followed by Host confirmation. Browser changes and focus
changes can invalidate it. Assigning `currentUrl` only invalidates the cache; it
does not set a URL or navigate. Do not call internal confirmation/invalidation
helpers to manufacture a trusted URL. Use a documented browser action when you
intend to navigate, and verify its result separately; see
[browser adapters](browser-editor.md#browser-extension).

`f.jsPath` is the application root (or runtime root without an application), `f.runtimePath` is the runtime root, and `f.jsPaths` deduplicates the two. Build paths with `f.path.join`; do not hardcode a user's checkout.

### Accessors with lifetimes

The facade inherits getters/setters from `FAccessors`:

- `isOnlyShowInfo`: true for about one second after assigning a truthy value; setting false resets it.
- `lastRunnedJs` and `lastRunnedJs2`–`4`: runtime-maintained recent-script locations, loaded/persisted asynchronously. Assigning can update history; this is not a generic application setting.
- `afterPosition`: a callback slot whose getter expires after five seconds. `inputSync` uses it; do not use it as a general queue.
- `currentImport`: expires after twelve seconds; `clipboardTemp` is a transient slot.

Do not spread `f` into a replacement object: doing so loses its prototype accessors and runtime identity.

## Output and UI

| Call | Return / behavior |
| --- | --- |
| `f.info(message, isShow, tag?, isFromSelf?)` | Formatted, batched information with deferred display by default. Calls are debounced around 150 ms. A tag groups or replaces related output. The return value is usually `undefined`. The tag `'__temp'` returns `Promise<boolean>` for temporary delivery. |
| `f.log(message, isShow, tag?, isFromSelf?)` | Informational UI output plus Host INFO persistence for an existing managed script identity. Each call is sent separately. Display is deferred by default. The return value is usually `undefined`. The tag `'__temp'` stays in memory and returns its delivery result. |
| `f.error(message, isShow = true, tag)` | `undefined`; independent error diagnostics with stacks and automatic source attribution. |
| `f.show(message, isAutoClose = true, tag?, isError?)` | Requests a popup and returns `undefined`. The optional tag deduplicates popups. Error styling requires `isError` to be `true`. |
| `f.showToast(message, isError = true)` | `undefined`; sends a native toast request. Use `false` for non-error output. |
| `f.tip(text, isError)` | `undefined`; sends a completion/info hint; an identifier-like word can be treated as completion text. |
| `await f.copyUi(textOrCallback, ...args)` | A Fast UI command-link string. Text may be stored in temporary local DB state; callbacks are registered in runtime memory. Creating the string does not itself copy anything. |
| `await f.sendToFast(result)` | Serialized message-send queue completion; strings become `{type: 'info', content: ...}`. The wrapper logs publish failures rather than rejecting them. |

```js
// Inside an already-loaded command's main function.
f.info('Preview ready', true, 'example-preview')
f.showToast('Preview ready', false)
```

These methods send to Fast's UI. They are not console-only logging, a confirmation dialog, or proof that a user saw the message. Avoid logging secrets or private clipboard contents. Do not put untrusted text into executable Fast command-link markup.

Call `f.log('Preview ready')` or `f.error('Preview failed', false)` without
passing a script ID. Logging captures the current managed identity before
batching, so a later flush does not borrow another script's ID. With no existing
ID, `f.log` remains UI-only; logging alone never inserts `@id`.
The `__temp` branch accepts literal text and returns its temporary-delivery
result, not proof the user saw it; it requires a connected, supporting Host.
For delayed callbacks, the runtime captures identity only at the documented
[registration boundaries](../foundation/runtime.md#execution-attribution).
Arbitrary third-party callbacks/threads are not covered by that guarantee.

### Host Markdown quick reference

Pass Markdown text to the existing UI methods (for example, `f.info`); do not
build `FlowDocument`/XAML or pre-render it before logging. The host owns the
Markdown-to-display conversion. This is FastGoTo's dialect, not a promise of
full CommonMark/HTML support.

- Headings start with `## ` (level one) and `### ` (level two), including the
  following space. A single `# ` is ordinary text, not a heading in FastGoTo.
  Do not use CommonMark's heading levels when generating host UI text.
- `**important**`: theme emphasis, not a fixed warning color. The current default
  is orange-brown in dark mode and dark text in light mode.
- `++connected++`: green text; `//extra detail//`: muted text. Colors follow the
  host theme (`**` uses `MarkdownStrongBrush`; `++` uses `ConsoleDarkSuccessBrush`).
- `[label](tooltip text)`: hover hint when the target is neither a URL nor an `@`
  command. Do not put untrusted input into command-link targets.
- Tables use `|` between cells. In this host's dialect, `---` gives an unstyled
  table without a highlighted header; `===` applies the header/table style.
  Use `---` for count grids where the first row is data, not column names.
  Keep a label and count together in one cell, such as `Input 4000`.
- For agent drafts, use a short fixed heading followed by a line containing
  `'txt`, validated plain text on the next lines and a final line containing
  only `'`. This creates a left rule and one built-in copy action for the body.
  Reject standalone closing delimiters in the response. Do not append another
  `f.copyUi` or put the title/actions inside the block.
- For comparisons prefer ASCII `|` and `===` per column. This draws a header
  with top and bottom rules and a final bottom rule. The box-drawing `│`
  opts into vertical dividers. See [complete result examples](../authoring/agent-results.md).
- For a native multiline quote, put a single ASCII apostrophe on its own line
  before and after the text. Do not substitute generic `>` quoting by assumption.

For an explicit action next to a preview use a fixed command name and an
opaque single-use token, for example `[填写](@FGPolishApply  opaqueToken)`.
The two ASCII spaces separate the indexed command from its argument. The
Host looks up a unique matching command, sets its arguments and invokes it.
It does not bind a JavaScript closure to an arbitrary Markdown label.
Use the command's `argStr` to look up the pending result, recheck the
source window and selection, and expire or consume the token. A process
scope such as `// >> ^notepad$` sets the Host's previous-window flag but
does not prove the target is still correct. Use `await f.copyUi(value)` only for a separate inline copy action. Keep model output out of executable markup, including
the visible body. The [worked example](../examples/polish/README.md) accepts
a small plain-text alphabet and sends a fixed paste shortcut separately.

Native heading example:

```text
# This stays ordinary text
## Overview
### Service ports
```

Native table styles (not interchangeable CommonMark separators):

```text
|Input 4000|Copy 11|
|---|---|
|Clip 1|Hotkey 20|
```

```text
|Service|State|
|===|===|
|API|++connected++|
```

```js
f.info([
  '|Service|State|',
  '|===|===|',
  '|API|++connected++|',
  '|Input 4000|//loaded commands//|',
].join('\n'), true, 'example-status')
```

```js
f.info([
  "'",
  '**Port changed**: update custom API callers to the actual port.',
  '[Why?](The default port was occupied.)',
  "'",
].join('\n'), true, 'example-port-advice')
```

## Timing and subscriptions

- `await f.sleep(milliseconds)` returns `Promise<void>` after a timer. It does not check application readiness.
- `f.once(key, callback, args = [])` invokes the first callback at most once for a caller-scoped runtime cache key and returns `undefined`. Pass callback arguments as an array. Existing calls can still pass `{args}`.
- `f.debounce(key, callback, options = {})` and `f.throttle(...)` return `undefined`. A numeric `options` value means a delay; default delay is 150 ms. They retain the latest callback under a caller-scoped key, capture registration identity and cache the Lodash wrapper. Use a distinctive key within that caller, capture needed values in a closure, and do not await these as job completion. Reusing a key in that scope does not rebuild its first timing configuration.
- `f.whenShow(processName, callback)` registers callbacks for a process name without `.exe`; it returns no unsubscribe handle.
- `f.subscribeOnTopChanged(callback)` and `f.subscribeOnWindowLocationChanged(callback)` are installed by `fast.js`; each returns an unsubscribe function. The latter handles geometry changes without rerunning foreground-window handlers. Clean up listeners when the owning component stops or reloads.

## Localization

`f.locale` starts as `'en'`; runtime synchronization can change it. `f.supportedLocales` is the Host-advertised locale list. Compatibility defaults are `en`, `zh-CN`, `zh-TW`, `es`, `ja`, `de`, `fr`, and `ko`; `ko-KR` and `ko_KR` normalize to `ko`. Korean selection requires a matching Host that advertises `ko`. `f.t(sourceText)` resolves a short source string from the localization resources. `f.tLong({en: 'Ready', 'zh-CN': '就绪', ko: '준비됨'})` resolves an inline map, with the first nonempty source string as fallback. Both return text synchronously. Do not confuse these UI helpers with the external-service `await f.translate(text)` helper.

## Native RPC versus message publication

### `await f.emit(topic, payload)`

Use only a known host topic. The implementation sends string payloads unchanged and JSON-stringifies the entire second argument otherwise. Despite the destructured signature `emit(topic, {data} = {})`, a handler expecting `hwnd` receives it at the top level:

```js
const hwnd = f.fast.currentWindow.hwnd
if (!hwnd || hwnd === '0') return
const result = await f.emit('getWindowTitle', {hwnd})
if (typeof result?.title !== 'string') return
f.info(result.title, true)
```

Do not change this to `{data: {hwnd}}`. By contrast, dedicated wrappers such as `setTopWindow({data: ...})` have their own protobuf payload contract; do not generalize one shape to every API.

Selected read-only topics verified in `EmitHandler.cs`:

| Topic and payload | Returned fields |
| --- | --- |
| `'getWindowTitle', {hwnd}` | `{title}` |
| `'isWindow', {hwnd}` | `{result: boolean}` |
| `'screens', {}` | `{value: [{primary, name, x, y, width, height}]}` |
| `'getMousePoint', {}` | `{x, y}` in screen coordinates |

The Promise resolves the parsed handler dictionary, not the RPC envelope. Some handlers return `{ok: false}`, some `{error}`, and others a topic-specific field. The native dispatcher can log a handler exception and still return an outer `Ok = true`; an empty dictionary is not success. The pinned JS `emit` wrapper logs transport errors without settling its Promise, so it is not a bounded/reliably rejecting request API. A caller timeout cannot cancel an already dispatched operation. Do not automatically retry an uncertain mutation.

Some host handlers accept the string `'help'` or `'?'` to display their own help. Only use a verified topic; `emit` is not a general JavaScript evaluator. Avoid the pinned `currentScreen` result for geometry: its implementation does not populate independent x/y/width/height values.

### Publication and subscriptions

- `f.publish(topic, data, source = 'node')` / `f.publishToFast(channel, data)` return a message object immediately. They are best-effort notifications; no completion Promise.
- `await f.publishAsync(topic, data, source = 'node')` / `publishToFastAsync` wait for connection availability and a successful server acknowledgement; transport errors or negative acknowledgement reject. Acknowledgement is not completion of a downstream UI operation.
- `f.subscribe(topic, handler)` returns one unsubscribe function; `handler` receives the message string.
- `f.subscribeToFast([topic], handler)` returns an array of unsubscribe functions; `handler(channel, message)` receives both. Pass an array: the implementation calls `.flat()` even though the comment also advertises a string.
- `await f.waitForGrpcReady()` waits for readiness without a caller-configured deadline.

Sources: [message/UI implementation](https://github.com/mmsan/fastjs-runtime/blob/705e0165b197e6793246ba43277a0739ddf3c3dd/utils/f-message.js), [accessors](https://github.com/mmsan/fastjs-runtime/blob/a2927b4883c904a8a334b064c4f64b3ae322d1d9/utils/f-accessors.js), [native topic handlers](https://github.com/mmsan/fast/blob/f585eaa309d4ebcd2df90f4bce0d210e8ca7195f/fast/common/EmitHandler.cs). See [Sources](sources.md) for the complete verification baseline.

