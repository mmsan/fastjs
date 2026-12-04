# Service and lifecycle triggers

These scripts run inside the shared Node process, often without a foreground user action. An enabled module can execute automatically when its lifecycle fires; pending or disabled features are gated. Establish the intended target, frequency, data handling, and authorization before installing it. Do not start the host/runtime, open a service port, or create a watcher merely to verify these docs.

## Registration rules

The runtime normally considers both its own root and the application root, in that order. This does not imply a universal override rule: requests stop at the first matching file, socket names are assigned into a shared map, and API requests select an inventory entry by basename. Avoid collisions with runtime files and use distinctive application names.

| Directory | Required export | Discovery and invocation |
| --- | --- | --- |
| `api/` | `main(body)` | Current feature inventory; route by basename, authorized module imported per request |
| `request/` | `main(request)` | Direct `<kebab-case-type>.js`, then `<exact-type>.js` lookup per root |
| `timer/` | `main()` | Flat `.js`/`.cjs`; scanned on the five-second timer tick |
| `node-init/` | Optional `main({})` | `.js`/`.cjs`, depth setting 13; imported after runtime readiness |
| `system-init/` | `main(options)` | Host scans `*.js` recursively when autorun startup is requested |
| `socket-browser/` | `onMessage(message, socket)` | Flat `.js`/`.cjs`; indexed by camel-cased basename |
| `watch/` | `watchPath`, `run(event)` | Flat `.js`/`.cjs`; registered during runtime initialization |

For flat discovery, keep the entry module directly under the named directory; import helpers from `utils/`. A default export is not substituted for a required named export. Do not put work at module top level simply to bypass the lifecycle contract.

## HTTP API

An `api/sample-status.js` module registers `POST /sample-status`. It receives the parsed request body directly, not a Koa context, and its awaited return becomes `ctx.body`:

An optional second argument supplies frozen transport metadata: `remoteAddress` from the actual socket (not forwarded headers), `host`, `origin`, `fetchSite`, and `isJson`. Handlers needing local-only access must validate this metadata and reject missing metadata. Exporting `sensitiveResponse = true` sets `Cache-Control: no-store` on successful responses; it does not authenticate callers or prevent a caller from saving the response.

```js
export function main(body) {
  if (!body || typeof body.label !== 'string' || body.label.length > 80) {
    return {ok: false, error: 'Expected a short label'}
  }
  return {ok: true, label: body.label}
}
```

This illustrates the handler shape only. There is no automatic command context, argument initialization, or `getCmds` behavior. Use a serializable result. The configuration addition selects from the current static inventory on each POST, rejects an unauthorized feature with HTTP 403, and checks authorization again after import. Newly discovered/enabled API features therefore do not need a separate startup route registration. Keep unique basenames even across subdirectories; the first matching entry wins.

The endpoint comes from `fastEndpoints.HTTP` (9073 in ordinary operation). The server calls `app.listen(port)` without a loopback hostname. Feature authorization gates the server-side script, but it does not authenticate the HTTP caller. Do not describe it as a private authenticated API, expose it through tunnels/firewall changes, or add handlers that trust arbitrary input. Avoid credentials, arbitrary file paths, arbitrary commands, and sensitive responses. Service access changes require separate authorization; see [safety](../foundation/safety.md).

## Host request handlers

The host's common request channel supplies `{type, id, data, ...}`. `requestCommon` tries the kebab-cased filename and then exact type filename within each root, stopping at the first existing `.js` file. For example, type `sampleStatus` can resolve `request/sample-status.js`.

```js
export function main({data}) {
  if (!data || typeof data.label !== 'string') {
    return {ok: false, msg: 'Expected a label'}
  }
  return {ok: true, data: {label: data.label}}
}
```

The invocation is `{context: f.fast.currentWindow, ...message}`. A message's own `context` can replace that default. Only `data` strings starting with `{` are tentatively JSON-decoded; arrays, numbers, whitespace-prefixed JSON, and ordinary strings are not generally decoded by this check. Validate the resulting type instead of assuming a JSON object.

Return behavior is specific:

- `true`: send an empty acknowledgment with the original request `id`.
- A non-array object: send that object's fields plus the original `id` through `f.responseCommon`.
- `false`, a string, a number, an array, or `undefined`: no automatic response.
- A caught exception from `main`: log it and respond with `{id, msg: error.message}`.

An absent file/export returns without a response; module import failures are outside the handler's inner `try`. A caller waiting for a response can therefore time out. Return an explicit error object for validation failures that need acknowledgment. Do not leak secret payloads in error messages. Registration makes a handler available to an existing request producer; inventing a new type does not make the host send it. This path does not initialize ordinary command argument globals.

## Timers

Each `timer/` module exports `main()` with no arguments. The runtime scans the directory approximately every five seconds and schedules each call independently; it does not wait for one run to finish before allowing the next tick. The return value is ignored. A slow asynchronous task can overlap itself.

Use a local in-flight guard, bounded work, and explicit error reporting. If a less frequent check is needed, track elapsed time or use a verified helper; the existing `f.isDo(n, key)` pattern counts invocations and is not a wall-clock scheduler. Timers are best-effort process-lifetime checks, not durable jobs or exact deadline guarantees. They do not carry fresh `argStr`, `context`, or permission to act on whatever window happens to be current.

`cmd/` metadata `// @cron ...` is a separate host scheduler. The pinned host uses a five-field cron expression (minute, hour, day, month, weekday), can accept an extra year filter, and calculates today's remaining occurrences using host local time. Some high-frequency patterns are queued to run immediately on catalog refresh. Do not confuse cron with the runtime's five-second scan, or promise missed-run recovery/exact-once delivery. Adding either form is a recurring behavior change that must be in the authorized task scope.

For a configurable schedule, use the exact `// @cron ${schedule}` reference to a
declared `// @config schedule text` (or `string`) field. The host uses only its
saved override or static string default, validates it before Save with the
existing cron parser, and reindexes/reschedules that file after commit. Blank
disables the schedule. This is a strict field reference, not general template
interpolation or a global schedule panel; see the
[complete example](configuration.md#configure-an-existing-cron-schedule).

## Node initialization

`node-init/` modules are imported after the Node process has registered with the host and the browser/editor socket module is loaded. For each enabled module, if `main` is a function, the runtime awaits `main({})`. In the configuration addition, its returned instance is retained for an optional `dispose()` cleanup. Import or callback errors are logged and scanning continues.

```js
let unsubscribe

export function main() {
  destroy()
  unsubscribe = f.subscribeOnTopChanged(() => {
    // Only the explicitly requested, bounded process-lifetime behavior.
  })
  return {dispose: destroy}
}

export function destroy() {
  unsubscribe?.()
  unsubscribe = undefined
}
```

This is a process startup hook, not a Windows startup hook and not an every-file-save callback. `main` is optional because import-time setup exists in runtime modules, but application code should prefer an explicit entrypoint and cleanup. Module-local flags reset after a reload or process replacement; they are not durable once-only guarantees.

When configuration changes for an already-loaded startup feature, the runtime
awaits the returned instance's `dispose()`, otherwise an exported `destroy()` or
`dispose()`. It reimports and calls `main({})` only if the feature is still
enabled. A feature with no cleanup hook reports a required restart to stop its
existing callbacks; the configuration path does not automatically restart the
service. Do not mistake a plain source edit for a complete lifecycle restart.
Close listeners, intervals and queued work explicitly; external OS operations
already underway are not undone by disabling or reloading a script.

## System initialization

`system-init/` is driven by the Windows host, not `runNodeInitModules`. In the pinned host, an `autorun` marker starts the dispatcher. It enumerates `*.js` recursively, waits for the JS service, and invokes pending scripts as command-style `main(options)` calls with a `systemInitRunId`.

The configuration addition also gates this category before dispatch and tracks loaded startup modules for cleanup. Export `destroy()` when a system-init module installs persistent listeners, queues or timers, so disable/reconfiguration can release them.

Completion is tracked by file for the current Windows boot, persisted by the host. Unacknowledged scripts are retried about every ten seconds while the dispatcher is running. This is not “run at every Node restart,” and merely editing a file does not schedule it.

Important: the runtime emits `systemInitDone` in `runJsCmd`'s `finally` block, including after caught script errors or a missing `main`. Acknowledgment means the dispatch attempt finished, not that the intended action succeeded. Conversely, a long-running handler can be dispatched again before acknowledgment. Make work idempotent, bounded, and explicitly verified; do not rely on exactly-once semantics or use thrown exceptions as a retry mechanism. Do not manipulate startup markers or enable autorun as a documentation test.

## Browser socket handlers

`socket-browser/sample-status.js` is registered as `sampleStatus` using `f.to.humpName` on the basename. An incoming message with `type: 'sampleStatus'` dispatches to the module's named `onMessage(message, ws)` export. An exported `send` helper in an existing module is only a helper, not a required registration hook.

The incoming message may carry `type`, `tid`, `data`, and sender-specific fields; the framework does not impose a universal payload schema. Return values are ignored, and the dispatcher does not await the handler. If using `async`, catch failures within the handler. Send an explicitly designed response on the supplied `ws` only when that protocol and data disclosure are authorized; returning a response object does not send it.

This shares the browser/editor WebSocket service (ordinary endpoint 9072), but is not a replacement for the typed editor bridge. A filename collision can replace an earlier handler in the registry. Incoming `__from` or other self-declared fields are not proof of identity or authority. Validate shapes and bound payloads; do not expose a generic command evaluator, arbitrary filesystem access, or sensitive data. The server's address/authentication boundary must be checked before any new producer is connected.

## File watchers

Export an approved `watchPath` and a named `run({eventType, fileName, watchPath})`; optionally export `watchParent = true`. No `main` export is used. The watched target is a file or directory, not the watcher module itself.

- `eventType` is the underlying `fs.watch` value `rename` or `change`; `rename` is not a guarantee of deletion.
- For a directory, `fileName` is relative to that target; the directory itself is represented by `'.'`.
- For a file target, the parent directory is watched and events are filtered to that file; `fileName` is relative to the parent.
- Existing directories are recursive. Use `watchParent` for a target directory that may be deleted, subject to platform watcher behavior.
- Duplicate events are debounced by path/event (300 ms, with a 2000 ms maximum wait). Unchanged file content and unchanged file mtimes can suppress callbacks. `temp/` entries and names ending in `~` are filtered.
- `run` is awaited inside each debounced callback, and errors are logged. Different callbacks may still overlap; there is no global serialization or durable event queue.

Recheck existence/type before reading, handle rename/deletion races, constrain the path to the approved target, and avoid feedback loops. A watcher is not a permission boundary. Never add deployment/build watchers, watch an entire machine, or execute received file contents as code in this template.

At initialization, enabled watcher modules are loaded after a short delay. An empty `watchPath` registers nothing; never coerce it into the current directory. Configuration changes close old handles and pending debounce callbacks before re-registering. `f.reloadWatch(filePath)` reloads one module's configuration and replaces its handles; the shared project watcher calls it for changes to existing watcher modules. Do not assume creation, removal, or every platform event hot-registers/cleans up correctly. Use the supported [runtime lifecycle](../foundation/runtime.md) and verify configuration without starting live monitoring unless authorized.

## Source anchors

Pinned paths in [sources](../reference/sources.md): runtime `fast.js` (`runTimers`, `runNodeInitModules`, `initBrowserSocket`, `watchPaths`, API routes), `handlers/js-command.js` (`requestCommon`, `runJsCmd`), `utils/util.js`, `utils/socket-browser.js`, `utils/test-endpoints.js`, `utils/to.js`, and `watch/fast-watch.js`; host `fast/TaskThread.cs`, `fast/TaskInit.cs`, and `fast/loader/Js.cs`.
