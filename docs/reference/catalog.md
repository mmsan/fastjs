# Capability catalog

For a compact view of the framework's modules and less-common capabilities, start
with the [capability-to-source map](api-members.md). Follow one source link for
exact method signatures; the rows below are a task-oriented companion, not required upfront reading.

Start from [the reference overview](README.md). Names below exist in the pinned runtime; inclusion does not promise that every machine has the associated service, plugin, or account configured. Read the linked topic before use.

The [script-configuration addition](sources.md#script-configuration-addition)
extends the baseline with `featureSpace`, `loadFeatureById`, `openFeatureConfiguration` and
`refreshFeatureConfiguration`; see its [reference](script-configuration.md).

## Everyday script APIs

| Capability | Members to look for | Topic / source module |
| --- | --- | --- |
| User-visible information | `info`, `log`, `error`, `show`, `tip`, `showToast`, `copyUi` | [Core and UI](core-ui.md); `f-message.js`, `f-fast.js`, `f-ui.js` |
| Runtime observations | `fast.currentWindow`, `fast.clipboard`, `fast.currentUrl`, `child`, `argStr`, `context` | [Core and UI](core-ui.md); `f-core.js`, `f-command-state.js`, handlers |
| Locale | `locale`, `supportedLocales`, `t`, `tLong`, `normalizeLocale`, `loadI18n`, `translateCmd`, `I18nText` | [Core and UI](core-ui.md); `f.js`, `i18n.js` |
| Timing and events | `sleep`, `once`, `debounce`, `throttle`, `whenShow`, `subscribeOnTopChanged`, `subscribeOnWindowLocationChanged`, `subscribeOnExit` | [Core and UI](core-ui.md); [Exit cleanup](data-files.md#before-the-javascript-service-exits); `f-time.js`, `fast.js`, `node-exit.js` |
| Native requests and messages | `emit`, `publish`, `publishAsync`, `publishToFast`, `publishToFastAsync`, `subscribe`, `subscribeToFast`, `sendToFast` | [Core and UI](core-ui.md); `f-input-commands.js`, `f-message.js` |
| Text and code input | `ctrlV`, `paste`, `pasteWithoutPosition`, `inputSync`, `inputCode`, `input.inputString` | [Input and automation](input-automation.md); `input.js`, `f-select.js`, `f-input-commands.js` |
| Keyboard and pointer scripts | `scriptSync`, `scriptSyncNoSleep`, `input.script`, `input.moveto`, `input.clickLeft`, `input.clickRight` | [Key scripts](key-script.md); `f-command.js`, `input.js` |
| Clipboard and selection | `copyText`, `copyFiles`, `getClipboard`, `ctrlC`, `ctrlCUntilNotEmpty`, `ctrlW`, `ctrlShiftW`, `selectTextInSelection`, `selectTextFromKeyword` | [Input and automation](input-automation.md); `f-input.js`, `f-input-commands.js`, `f-select.js` |
| Cursor movement | `left`, `right`, `shiftLeft`, `shiftRight`, `shiftEnd`, `shiftHome`, `home`, `shiftUp`, `shiftDown`, `ctrlShiftLeft`, `ctrlShiftRight`, `moveToLineEnd` | [Input and automation](input-automation.md); `f-input-commands.js` |
| Image recognition | `findImage`, `findImages`, `findLikeImages`, `clickImage`, `screenShot`, `getColor` | [Input and automation](input-automation.md); `f-input-commands.js`, `f-fast.js` |
| OCR | `ocr`, `ocrScreen`, `getText`, `getTexts`, `findText`, `waitText`, `getLines`, `clickText` | [Input and automation](input-automation.md); `f-image.js`, `f-input-commands.js`; use the read-only recipe first |
| Browser extension | `sendToChrome`, `sendToChromeBackground`, `hasChrome`, `getValueChrome`, `gotoChrome`, `clickChrome`, `focusChrome`, `positionChrome` | [Browser and editor](browser-editor.md); `f-chrome.js`, `socket-browser.js` |
| IDE bridge | `editorBridge.isLive`, `.getCurrentInfo`, `.getCurrentSelectedText`, `.input`, `.openFile`, `.find`, `.executeIdeCommand`, `.subscribe` | [Browser and editor](browser-editor.md); `editor-bridge.js` |
| Paths and files | `fs`, `path`, `os`, `join`, `tempDir`, `readFile`, `readLine`, `download`, `getSuffix`, `getExtension` | [Data and files](data-files.md); `f-core.js`, `f-file.js`, `f-io.js` |
| Data and cache | `db`, `dataToday`, `dataWeek`, `flushData`, `retryDataSave`, `dataSaveState`, `atomicDataUpdate`, `getCache`, `setCache`, `CacheType` | [Data and files](data-files.md); `script-storage.js`, `script-db-store.js`, `script-period-data.js`, `f-common.js` |
| Image files | `compressBuffer`, `compress`, `fileToBase64`, `base64ToFile`, `saveBase64Temp`, `isImgFile` | [Data and files](data-files.md); `f-image.js`, `f-file.js`, `f-io.js` |
| HTTP and processes | `get`, `post`, `axios`, `fetch`, `cmd`, `cmdSync`, `cmdShow`, `cmdAdminShow`, `cmder`, `runPy` | [Data and files](data-files.md); `f-network.js`, `f-command.js`, `cmder.js` |
| String utilities | `formatInputText`, `parseYml`, `yml`, `clone`, `replaceLast`, `similarity`, `toEnPunctuation`, `toCnPunctuation`, `hasCnPunctuation` | [Data and files](data-files.md); `f-string.js` |
| Input-language utilities | `getArg`, `getArgs`, `getLastArg`, `getLastExpression`, `getFirstExpression`, `keywords`, `simpleName`, `formatWithIndent`, `trimStartLines`, `getWidth` | `f-command.js`, `f-string.js`, `f-keywords.js`, `f-str.js`; depend on parsing/formatting conventions |
| Inflection and identifiers | `plural`, `singular`, `isPlural`, `isSingular`, `uuid`, `md5`, `hash`, `getTimeId`, `getLogId` | `f-file.js`, `f-core.js`, `f-time.js`; `uuid` is a timestamp plus a process-local counter, not a cryptographic UUID |
| Window/process navigation | `isRunningProcess`, `getTopWindow`, `getTopWindowTitle`, `getTopWindowProcess`, `setTopWindow`, `gotoProcess`, `gotoFile`, `gotoJs`, `openExplorer` | `f-input-commands.js`, `f-common.js`, `f-fast.js`; check the exact native payload and foreground effects |
| Environment predicates | `isBrowser`, `isIdea64`, `isCode`, `isVsCode`, `isVisualStudio`, `isTerminal`, `isEditCode`, language predicates such as `isJs` | `f-platform.js`, `f-input-commands.js`; predicates are not bridge-liveness checks |
| Credential vault | `credential.get`, `.exists`, `.save`, `.remove`, `.delete` | [Data and files](data-files.md); `credential.js`; requires host vault/session and explicit authority for secret handling |

## Optional integration modules

`utils/json-yaml.js` and `utils/mysql.js` export reusable helpers
through explicit imports, not a shared `f` namespace. The corresponding
[reference](optional-integrations.md) covers private adapter dispatch, explicit
SQL targets, pure versus effectful formatting and application-owned MQTT.

## Discoverable, but not generic starter defaults

The facade also exposes specialized helpers such as `translate`, `sendEmail`, `sendIpadTask`, `spider`, `runSpider`, `addSpider`, `saveNote`, `speak`, `restart`, `workDir`, `editWithCode`, and `condaActivate`. Their presence is not proof that a service, environment variable, local program or account is configured. Updated path helpers take caller-owned optional settings; see [data and files](data-files.md#optional-machine-and-path-settings). Other specialized helpers still need source inspection. Inspect their module and dependencies; do not copy embedded deployment or machine assumptions into the starter.

Do not treat `__*` state, transport clients, callbacks/maps, startup stubs, or `FAccessors` bookkeeping as a stable application API. For example, the initial `isLiveJs` member is intentionally a no-op until the runtime installs its heartbeat implementation. `addRun` and `addFocusRuns` begin as empty placeholders in `f-input.js`; the lazy clipboard/focus handlers install their real implementations later. Do not assume direct registration is ready at startup. Prefer the directory-specific `getCmds` contract described in [processing](../authoring/processing.md).

## How to trace a missing detail

1. Locate the member in `utils/f.js`, including its prototype in `f-accessors.js` and any startup assignments in `fast.js`.
2. Read the implementation body, not only JSDoc. Some callback returns and miss cases differ from the comments.
3. For `emit`, read the matching method in the host's `fast/common/EmitHandler.cs`; for a dedicated RPC, check `fast/proto/ExeImpl.cs` and the protobuf contract.
4. For a plugin operation, read the selected bridge and verify it is connected before acting.
5. Keep application-specific extensions in the application's `utils/f.js` as non-conflicting named exports.

See [Sources](sources.md) for exact revisions and repository routing. This catalog deliberately avoids promising the behavior of every transitive library export.
