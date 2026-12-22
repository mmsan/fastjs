# Input, clipboard, and recognition

Desktop input can replace selected text, change focus, alter the clipboard, or activate a control. Confirm the intended target and scope before sending input. Recognition is an observation rather than permission to click. See [safety](../foundation/safety.md) and [key-script syntax](key-script.md).

## Choose the input lifecycle

| API | Return and intended use |
| --- | --- |
| `f.input` | Buffered `Input` instance. It is not callable. |
| `f.input.inputString(text, isPasteSample)` | `Input` or `undefined`; queues text, applies input-marker/editor rules, and may use clipboard paste. It is not a literal low-level keystroke API. |
| `f.input.inputCode(text, isPasteSample)` / `f.inputCode(...)` | `Input`; formats editor indentation, then queues the text. |
| `f.input.script(script, isWithHotkey)` | `Input`; queues key-script lines and schedules sending. Inside a hotkey script, hotkeys are suspended unless `isWithHotkey` is `true`. |
| `await f.inputSync(text, isPasteSample)` | `Promise<void>` resolved by the after-position callback. Requires the full host input lifecycle. |
| `await f.ctrlV(text, useBridge = true, scriptOptions)` | `true` if bridge input succeeded; `false` if it used the clipboard/key-script fallback. `false` does not itself mean that paste failed. |
| `await f.paste(text)` | Bridge-use boolean or `undefined` for empty text; also processes input/position behavior and displays input hints. |
| `await f.pasteWithoutPosition(text)` | `Promise<void>`; ignores position-marker interpretation but still inputs text. |
| `await f.scriptSync(script, options = {})` | `Promise<void>` after the host callback, with native caveats described in [key scripts](key-script.md#javascript-call-and-completion). |

Use JavaScript template literals at the call site to insert values, for example `` f.inputCode(`const count = ${count}`) ``.

The module named `f-input-commands.js` is spread directly into `f`; use `f.ctrlV`, `f.findImage`, etc. There is no separate `f.inputCommands` object in the pinned facade.

`f.input` methods batch through a shared instance and return before execution. `await f.input.inputString(...)` will not wait for text to arrive. `inputSync` temporarily installs `f.afterPosition`; overlapping calls or a missing callback can invalidate completion assumptions. Prefer the documented awaited high-level operation when a sequence depends on input completion, and verify the resulting document state.

`ctrlV` first requires a live editor bridge and confirmed editor focus, then checks `input`'s `success === true`. Otherwise it sends copy/paste key-script input. In this pinned source, Python context outside IDEA can produce `ctrlfalse v` in the fallback modifier interpolation; do not assume native fallback paste succeeds there. `paste` treats an empty string specially by sending Space then Backspace; it is not a guaranteed no-op. Placeholder text such as `[[...]]` can influence the input pipeline. Do not use these helpers as an escaping layer for arbitrary external script text.

## Clipboard and selection

| Call | Result / caveat |
| --- | --- |
| `f.copyText(text, isTrimEmptiyLine)` | `undefined`; publishes a clipboard replacement, optionally trimming leading/trailing empty lines. No delivery acknowledgement. |
| `await f.copyFiles(files)` | `Promise<void>`; replaces the clipboard with file references through the host. |
| `await f.getTopWindow()` | Read the native foreground handle from the response **.data** string. Check it against the captured `fromWindow` before reading a selection and again before pasting. The cached `f.fast.currentWindow` alone can be stale. Bound the wait on transport errors. |
| `await f.getClipboard(options = {})` | Host text data. The pinned wrapper logs a transport error without settling the Promise. It is not a structured snapshot of every clipboard format. |
| `await f.ctrlC()` | Text: prefers a live input-capable editor bridge, then native copy. Empty bridge selection can return the current line plus `\n`. |
| `await f.ctrlCUntilNotEmpty(deep = 0)` | Retries copy for roughly three seconds, with one stability retry; can still return empty text. |
| `await f.ctrlW()` / `ctrlShiftW(count = 1)` | Expand/shrink selection via a live bridge or key-script fallback. These are editor-dependent operations, not universal Windows shortcuts. |

Copying is an operation, not a passive read of selected text: the fallback can send Ctrl+C and use clipboard backup/restore logic. Do not promise complete clipboard preservation. In terminals, Ctrl+C may interrupt a program. Avoid it as a universal selection-read method.

Cursor helpers `left(count, noSleep = false)`, `right`, `shiftLeft`, `shiftRight`, `shiftEnd`, `ctrlShiftLeft`, `ctrlShiftRight`, `home`, `shiftUp(count = 1)`, and `shiftDown(count = 1)` can prefer IDE bridge operations and then fall back to key scripts. `home`/vertical selection may mean logical document lines through a bridge. Await sequential operations; the same keys can behave differently in non-editor controls.

More specialized selection APIs are `selectText(start, destinationText, allText)`, `selectTextInSelection(destinationText, allText, canCtrlW)`, and `selectTextFromKeyword(texts, allText)`. They can copy, move, expand, and recalibrate selection. `selectText` expects normalized text without `\r` and rejects a start offset greater than 15000. Inspect the implementation rather than using them to search an unknown document blindly.

## Coordinates and regions

- Key-script `moveto(x,y)` and `click(x,y)` use absolute screen coordinates.
- Key-script `move(x,y)` uses coordinates relative to the foreground window. It is not a relative delta from the current pointer.
- Recognition helpers return screen coordinates after adding the capture origin where applicable; raw OCR boxes are relative to their image/capture.
- Region strings can use the host's grid notation (such as `'33,66'`) or a rectangle written as `'800,600,1000,700'` meaning left, top, right, bottom. Omitted range selects the host's current-window capture. Do not pass a `{x,y,width,height}` object where a range string is expected.
- Multi-monitor desktops can have negative coordinates. Zero is a valid coordinate; use `Number.isFinite`, not `if (x)`.
- Check the actual monitor, window bounds, DPI, and region meaning. A rectangle must be within valid screen bounds; it is not automatically tied to the same target window after a focus change.

`await f.screenShot(rangeString)` or `await f.screenShot(options)` returns the native screenshot response, not an image Buffer. Consult the installed protobuf/native response before reading fields. This wrapper also logs transport errors without settling. `await f.getColor(x, y)` forwards to the native `getColor` topic; it is an observation, not a target validator.

## Image search and guarded clicks

`await f.findImage(file, range, options)` accepts a file path or image data URL. The second argument is a screen-grid or coordinate range. Omit it or pass `undefined` to use the current window. The third argument is an optional object with `isShow`, `withColor`, and `isFromBottom`.

Use `await f.findImage(file, range, {isFromBottom: true})` to select the bottommost match (leftmost at equal y). The default retains native best-match selection. Bottom-first selection uses the existing native multi-match API and the single-match confidence threshold (> 0.88). It selects from up to 100 candidates ranked by native confidence. `clickImage(file, range, {isFromBottom: true})` forwards the same option. With `isShow: true`, this path displays the native multi-match visualization.

A successful result supplies center `x/y` and may supply `left/top/width/height`. A host failure can resolve to `{msg}` rather than reject; transport, empty-response, or JSON-parse errors reject. Always validate the result:

```js
// Read-only matching example. This does not move or click the mouse.
const file = f.path.join(f.jsPath, 'assets', 'example-target.png')
if (!f.fs.isFile(file)) return
const match = await f.findImage(file, undefined, {isShow: false})
if (!Number.isFinite(match?.x) || !Number.isFinite(match?.y)) {
  f.info('No usable image match.', true)
  return
}
f.info({x: match.x, y: match.y}, true)
```

`await f.findAnyImage([fileA, fileB], range, options)` looks for any of the supplied images in the same region. It accepts the same options as `findImage`. Supply a candidate object such as `{file: fileB, range: '33,66', withColor: false}` to override the shared settings for that image. The existing candidate-object array form also works on its own.

`findAnyImage` starts at most four requests per call, returns the first match with finite `x/y` plus its `file`, and stops starting queued candidates after a hit. Already dispatched requests can finish. An empty list or all misses returns `{}`. If no candidate matches and any request rejects, it rejects with the first failure in input order.

`await f.findImages(file, range, {isShow, withColor})` looks for multiple matches of one image. It accepts a file path or image data URL and returns the native multi-match result, which can be an array or `{}`. Transport errors, explicit host errors, and invalid or missing replies reject. Older calls such as `findImages(file, options)`, `findImages(file, isShow)`, and `findImages(file, range, isShow)` still work. `findLikeImages(file, range, isShow)` exposes the separate host similarity search.

`await f.clickImage(fileOrFiles, range, {timeout: 3000, throwOnTimeout: false})` captures the foreground target, repeatedly searches, and calls native `guardedClick`. It returns the matched file string. The default timeout is 6000 ms and throws on expiry. With `throwOnTimeout: false`, expiry returns `false`. A missing or changed target still throws. The same timeout options apply to `clickText` and `waitText`. `isNotExitTimeout: true` is still accepted when `throwOnTimeout` is omitted.

The guard checks the original window handle, process identity/start time, class, unchanged bounds, foreground state, virtual-screen bounds, and the window under the point, then rechecks after moving. It helps prevent stale-window clicks; it does not prove that a matched image is the intended control or that a transaction is authorized. Do not replace a guard failure with a raw coordinate click. The search timeout is not cancellation of an already pending RPC.

## OCR: start with read-only text

The host OCR service must be available. Screenshots/OCR can reveal private on-screen data; use a deliberate region and avoid printing sensitive text.

The current local runtime exposes `f.ocrScreen(range, isShow)` through `f-image.js`. Its callers `findText`, `getTexts`, `getText`, and `getLines` use that same capture helper and remain public `f` APIs. The table below describes their return values.

| Call | Result |
| --- | --- |
| `await f.ocr(imagePathOrPngBuffer, isShow)` | `[[[centerX, centerY, width, height], text, score], ...]`, relative to the source image. PNG Buffer input is limited to 16 MiB. File input can use slicing retries for a recognized community-edition box-limit error. |
| `await f.ocrScreen(range, isShow)` | `{x, y, items}`; x/y are capture origin, items use the same image-relative box format. Errors reject. |
| `await f.getText(range, isShow)` | A combined text string, possibly `''`; line grouping is heuristic. |
| `await f.getTexts(range, isShow)` | Text-keyed map of `{x, y, rate, t}` in screen coordinates; duplicate text keys receive suffixes. |
| `await f.findText(textOrTexts, range, {isShow, isCompleteMatch = false, isFromBottom = false} = {})` | Case-insensitive match object or `{}` on miss. Exact match is tried first, then substring unless complete matching is requested. Use `t` for recognized text; `text` is not populated identically in every branch. |

A minimal read-only recipe inside an existing async command:

```js
const text = await f.getText(undefined, false)
if (!text.trim()) {
  f.info('No text was recognized.', true)
  return
}
f.info(text, true)
```

This reads the current-window region and displays the recognition result. Only use it with non-sensitive content intended for display. It does not click recognized words or enter a loop that retries clicks.

For a deliberate, non-sensitive region, inspect the raw capture directly:

```js
const capture = await f.ocrScreen('33,66', false)
const boxes = capture.items.map(([box, text, score]) => ({
  x: capture.x + box[0], y: capture.y + box[1], text, score,
}))
f.info(boxes, true)
```

For raw boxes, screen centers are `capture.x + box[0]` and `capture.y + box[1]`. Keep scores as confidence observations, not certainty. If you only need text, do not convert OCR boxes into actions.

`await f.waitText(text, range, {isCompleteMatch: true, throwOnTimeout: false})` polls until it finds an exact match and returns `true`, including at zero or negative screen coordinates. `isCompleteMatch` defaults to `false`, which allows substring matches. A timeout returns `false` when requested and throws by default.

`await f.clickText(text, range, {timeout, throwOnTimeout, result, isCompleteMatch, isFromBottom})` uses the native foreground guard. It returns the matching search string or `false` on an allowed timeout. `isFromBottom: true` selects matches bottom to top (left to right at equal vertical positions). The default is top to bottom. Exact matches take priority over partial matches, and search strings retain their array priority. Inspect ambiguous OCR results before choosing a click target.

`getLines` has known grouping and coordinate limitations, including its y calculation and final-group handling. Prefer `ocrScreen` or `getTexts` for explicit geometry.

Sources: [input/recognition wrappers](https://github.com/mmsan/fastjs-runtime/blob/a2927b4883c904a8a334b064c4f64b3ae322d1d9/utils/f-input-commands.js), [buffered Input](https://github.com/mmsan/fastjs-runtime/blob/a2927b4883c904a8a334b064c4f64b3ae322d1d9/utils/input.js), [OCR](https://github.com/mmsan/fastjs-runtime/blob/a2927b4883c904a8a334b064c4f64b3ae322d1d9/utils/f-image.js), [native click guard](https://github.com/mmsan/fast/blob/f585eaa309d4ebcd2df90f4bce0d210e8ca7195f/fast/common/EmitHandler.cs), and [Sources](sources.md).
