# Shared API reference

Read this reference inside a FastJS application, after [runtime foundations](../foundation/runtime.md). The examples are documentation, not instructions to run live desktop automation. Review [safety](../foundation/safety.md) before any input, file write, network request, or process launch.

## Find the right page

| Need | Read |
| --- | --- |
| Discover a capability or its source module | [Catalog](catalog.md) |
| Scan framework capabilities without reading a large API reference | [Capability-to-source map](api-members.md) |
| Global state, output, timing, localization, native requests | [Core and UI](core-ui.md) |
| Script settings, compatibility cache/temp paths, release tooling | [Script configuration](script-configuration.md) |
| Private adapters, JSON/YAML helpers, explicit MySQL targets, application-owned MQTT | [Optional integrations](optional-integrations.md) |
| Script-owned DB, daily/weekly data, files, strings, HTTP, shell callbacks | [Data and files](data-files.md) |
| Browser extension and IDE plugin adapters | [Browser and editor](browser-editor.md) |
| Text input, selection, clipboard, screenshots, image search, OCR | [Input and automation](input-automation.md) |
| Physical keys, combinations, mouse instructions, `.scs` versus JS | [Key-script language](key-script.md) |
| Exact repository revisions and implementation references | [Sources](sources.md) |

This is a selective reference for script authors, not a dump of every exported internal field. Use the catalog to locate less-common helpers, then read the pinned implementation before relying on them.

## What `f` means

The runtime creates one shared facade with `Object.assign(new FAccessors(db), ...)`, exports it, and sets `globalThis.f`. Named exports from the application's `utils/f.js` extend that facade only when their names do not already exist. Do not replace shared members. `globalThis._` is Lodash.

Most module exports are spread onto `f`: for example, `findImage` from `f-input-commands.js` is `f.findImage(...)`. The imported variable called `inputCommands` is not an exported `f.inputCommands` namespace. Important exceptions are real objects/namespaces: `f.db`, `f.fs`, `f.path`, `f.os`, `f.input`, `f.editorBridge`, `f.credential`, `f.chrome`, and `f.fastGrpc`.

`f.input` is an `Input` instance with methods such as `inputString` and `script`; it is not callable as `f.input(text)`. Its buffered methods are not completion Promises. See [input lifecycles](input-automation.md#choose-the-input-lifecycle).

## Read signatures carefully

- `Promise<T>` means await it when later work depends on its result. A Promise may resolve to a failure or empty result; inspect the documented fields.
- Callback APIs such as `f.cmd` and `f.runPy` do not become completion barriers when prefixed with `await`.
- Buffered output and input APIs can return before the host receives or performs anything.
- `f.fast.currentWindow`, command fields, and bridge caches describe runtime observations, not a permanent lock on the foreground app.
- Native desktop calls need the running Windows host and its authenticated runtime connection. A plain Node process is not an equivalent environment.
- Importing the facade initializes services and storage. Do not import it merely to enumerate functions or validate these examples.

Source: [facade assembly](https://github.com/mmsan/fastjs-runtime/blob/a2927b4883c904a8a334b064c4f64b3ae322d1d9/utils/f.js), [runtime loading](https://github.com/mmsan/fastjs-runtime/blob/a2927b4883c904a8a334b064c4f64b3ae322d1d9/fast.js). These references follow the pinned snapshot in [Sources](sources.md), not an implied guarantee about a different installed version.
