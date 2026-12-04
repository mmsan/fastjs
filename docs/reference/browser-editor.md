# Browser and editor adapters

These APIs require their corresponding extension/plugin connections. Running FastJS, recognizing a process name, or seeing a cached file path does not establish that a bridge is usable. Do not substitute raw clicks for a failed bridge without rechecking the target and authorization.

## Browser extension

The Chrome-named facade talks to Fast's browser extension and page WebSockets. It is not Playwright, CDP, a general DOM library, or a browser installed by this starter. `f.isBrowser()` only recognizes the observed `chrome`/`msedge` process names; it does not prove that the page or background extension is connected.

`f.fast.currentUrl` is a short-lived Host-confirmed cache, not a fresh query,
navigation API or bridge-health probe; `currentUrlTime` is its valid observation
time in Unix milliseconds (otherwise `0`). Read the [URL cache contract](core-ui.md#browser-url-cache)
before using it as a precondition. Empty/expired state is unknown, not an empty
browser address, and a captured URL alone does not establish the current tab.

`f.chrome.focusWsFast` is the active page-extension socket. The background request helper uses `f.chrome.wsChromeBackground`. Browser/page restrictions and the extension's selector semantics still apply. Do not assume a nonstandard selector such as `:contains(...)` is browser-native CSS.

| Call | Result and timing |
| --- | --- |
| `await f.sendToChrome(message = {}, timeout = 6000)` | Correlated page response; `undefined` on timeout. It sends through the active page socket once. |
| `await f.sendToChromeBackground(message = {}, timeout = 6000)` | Correlated background response; `undefined` on timeout. May resend the same request ID when the socket changes during the wait. |
| `await f.hasChrome(selector)` | Extension's existence result, or `undefined` after about 6000 ms. Do not conflate timeout with a reliable `false`. |
| `await f.getValueChrome(selector, isImmediately)` | Extension's value result, or `undefined` after about 6000 ms; forwards `isImmediately`. |
| `await f.focusChrome(selector)` | `true` after acknowledgement; `undefined` after timeout. Changes page focus. |
| `await f.clickChrome(selector, isMouse)` | Normal extension-click path returns `true` after acknowledgement, otherwise `undefined`. Clicks are consequential actions. |
| `await f.positionChrome(selector, {height, timeout = 6000, more} = {})` | Center `{x, y}`, array, full response, or `undefined`, depending on extension response and `more`. `height` is a content-height correction, not the timeout. |
| `await f.gotoChrome(domain)` | Focuses an existing domain-matching tab. If the extension confirms `tab_not_found`, opens the supplied HTTP(S) URL in Chrome (bare domains use HTTPS), waits for tab confirmation, then foregrounds Chrome. Returns a result with `success`, or `{}`/`{success: false}` on failure; extension timeouts do not open duplicate tabs. |

```js
// Read-only page inspection, after verifying the expected browser tab.
if (f.chrome?.focusWsFast?.readyState !== 1) {
  f.info('The page extension is not connected.', true)
  return
}
const exists = await f.hasChrome('#example-title')
if (exists === undefined) {
  f.info('The page did not respond.', true)
  return
}
if (exists) {
  const value = await f.getValueChrome('#example-title', true)
  if (value !== undefined) f.info(String(value), true)
}
```

The high-level selector helpers use shared completion/result fields. Do not run multiple `hasChrome`, `getValueChrome`, or similar same-kind operations concurrently and assume responses remain isolated. Sequence them.

The pinned `clickChrome(selector, true)` mouse branch has weaker behavior: it uses a truthiness check for x and returns no positive click result. Avoid using this branch as a reliable guarded-click recipe. The extension click path also requires independent confirmation of the intended element and outcome.

## Editor bridge

`f.editorBridge` selects by the current process:

| Process | Platform | Required runtime bridge |
| --- | --- | --- |
| `idea64`, `clion64` | `idea` | `ideaFocusBridge` |
| `devenv` | `visualStudio` | `visualStudioBridge` |
| `Code` (matched case-insensitively here) | `vscode` | `vscodeBridge` |

The corresponding Fast IDE plugin must be installed/configured and connected. A method may be unavailable on one bridge even when another supports it. `invokeCurrent(method, ...args)` returns `null` when the current bridge/method is missing; most convenience methods pass through the adapter's result and may therefore return either a value, a Promise, or `null`. `await` safely handles both synchronous and Promise values, but it does not turn `null` into success.

### Read current context

- `getCurrentBridge()`, `getCurrentBridgeName()`, `getCurrentPlatform()`, `isCurrentEditor()` are synchronous selectors, not health probes.
- `await isLive()` returns a strict boolean.
- `await isEditorFocused()` returns `true`, `false`, or `null` if unknown.
- `getCurrentProjectName()`, `getCurrentProjectBasePath()`, `getCurrentFilePath()`, `getCurrentLine()`, `getCurrentEditor()`, and `getCurrentInfo()` expose bridge/cache state. The current file path can fall back to `f.fast.currentWindow.filePath`.
- `await getCurrentFilePathFresh()` requests object information and falls back to the cached path if the request fails.
- `await getCurrentSelectedText()`, `getCurrentLineContent()`, `getCurrentInputable()`, `getCurrentContext()`, and `getCurrentObjectInfo()` use the selected adapter's contract. `null`, empty text, and a missing selection are distinct.

```js
const bridge = f.editorBridge
if (!(await bridge.isLive())) return
if ((await bridge.isEditorFocused()) !== true) return
const selection = await bridge.getCurrentSelectedText()
if (typeof selection !== 'string') return
f.info(selection.length + ' selected characters', true)
```

### Edit and navigate only the intended document

| Method | Contract to verify |
| --- | --- |
| `await editorBridge.input(text)` | Inserts/replaces selection; check adapter result such as `success === true`. |
| `await editorBridge.deleteSelection(expectedText)` | Deletes only a selection matching the expected text; still requires editing authority. |
| `await editorBridge.beginInputUndo()` / `undoInput(token)` | Optional native input checkpoint and one-use opaque token. Do not assume every adapter supplies it or that it undoes unrelated actions. |
| `await editorBridge.openFile(filePath, line, column, options = {})` | Uses current project, or `options.projectName`. Also accepts `openFile(path, {line, column, projectName, ...})`; missing bridge/project returns `null`. Coordinate conventions are adapter-specific. |
| `await editorBridge.find(query, options = {})` | Current-document/project route; failure can be `false` or `null`. `handledNotFound` converts a `NOT_FOUND` result to `{handled: true}`, not a found match. |
| `await editorBridge.executeIdeCommand(commandId, ...args)` | Native IDE command/action ID; meaning and side effects belong to that IDE. |
| `await editorBridge.sendToCurrentProject(message, options = {})` | Forwards through the project bridge; missing bridge/project returns `null`. Requires the exact destination/message protocol. |

Movement and structural-selection adapters include `direction(command, count)`, `home`, `end`, `shiftHome`, `shiftUp(count = 1)`, `shiftDown(count = 1)`, `ctrlW`, and `ctrlShiftW`. High-level `f.ctrlV` and movement helpers may prefer the bridge then fall back to native key scripts; direct bridge calls do not promise that fallback. See [Input and automation](input-automation.md).

`editorBridge.subscribe(type, handler, options = {})` subscribes across available editor bridges and returns an unsubscribe function. `subscribe(handler, options)` means all event types (`'*'`). Keep and call the cleanup function; do not duplicate listeners on hot reload.

For standalone VS Code launch and optional source-prefix navigation mappings,
read [path/editor settings](data-files.md#optional-machine-and-path-settings).
`f.editWithCode(path, false, {executable})` takes its options in the third argument;
`f.gotoJs(file, {isCurrentWindow, process, hwnd, sourcePathMappings})` takes them in the second.
These helpers do not replace editor-bridge liveness and result checks.

Sources: [browser wrappers](https://github.com/mmsan/fastjs-runtime/blob/a2927b4883c904a8a334b064c4f64b3ae322d1d9/utils/f-chrome.js), [editor facade](https://github.com/mmsan/fastjs-runtime/blob/a2927b4883c904a8a334b064c4f64b3ae322d1d9/utils/editor-bridge.js), and [Sources](sources.md).
