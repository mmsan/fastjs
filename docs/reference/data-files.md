# Data, files, strings, and external work

## Feature-owned storage

Use `f.db` for a script's ordinary persistent state, and `f.dataToday` /
`f.dataWeek` for automatically saved period objects. The runtime supplies the
executing script's persistent ID; use a local key such as `'visits'`, without
passing an ID or constructing a namespace. Keep user settings in annotated
declarations and passwords/tokens in the Host vault, not in these ordinary stores.

A registered missing-ID script can run without hand-written metadata. Its first
managed storage access, including a read or a period getter, requests a durable
Base62 source ID through the protected Host writer. Storage is unavailable until
that write and runtime reconciliation are confirmed. Unknown execution identity,
invalid/duplicate IDs, read-only or changed source, and an unavailable protected
writer fail explicitly; there is no temporary-ID or shared-store fallback.
Scanning, opening settings and logging alone do not assign an ID. See
[identity and configuration](../authoring/configuration.md#identity-authorization-and-reload).

Ordinary helpers inherit their calling script. A managed A → B invocation uses
B's space and restores A afterwards, including across `await`. Retaining
`const db = f.db` does not pin a namespace: each operation captures the execution
identity at that call. Only explicit project initialization has an empty-ID
project scope; missing script context cannot borrow it. See
[execution attribution](../foundation/runtime.md#execution-attribution).

The Host/runtime-internal database imported by infrastructure remains global.
Do not import `fastjs-runtime/utils/db.js`, edit its tables or expose it as an
application storage shortcut. New script storage does **not** automatically
migrate old `store_*` records or the old global `__dataToday`/`__dataWeek`
values. An ownership namespace prevents accidental collisions, not access by
other arbitrary Node code in the same process. Existing `featureSpace` helpers
have [separate compatibility limits](script-configuration.md#owned-data-cache-and-temporary-files).

## Local persistence: `f.db`

This is a local SQLite-backed, Redis-style adapter, not the `f.redis` object or
a full Redis server. Every public facade operation returns a Promise. Always
`await` results and handle rejection; underlying SQLite transactions are
synchronous and cannot await an updater. The runtime chooses the database file.

| Call | Result / important details |
| --- | --- |
| `await f.db.get(key)` | String or `null` when absent; wrong stored type rejects. |
| `await f.db.set(key, value, expireSeconds)` | `'OK'`; stringifies the value, replaces any key type, and clears an old TTL when expiry is omitted/falsy. Serialize structured values explicitly. |
| `await f.db.setex(key, seconds, value)` | Sets the value with expiry in seconds; zero or a negative TTL makes it expired. |
| `await f.db.exists(key)` / `type(key)` | `1`/`0`; type is `string`, `hash`, `list`, `set`, `zset` or `none`. |
| `await f.db.incr(key)` | New safe integer; absent starts at 1; noninteger/out-of-range content rejects; keeps an existing TTL. |
| `await f.db.expire(key, seconds)` | `1` if present, otherwise `0`; zero/negative expiry deletes a present key. |
| `await f.db.persist(key)` / `ttl(key)` | Removes expiry with a change count; TTL is seconds, `-1` for no expiry, `-2` for absent. |
| `await f.db.hget(key, field)` / `hset(key, field, value)` | String or `null`; set returns `1` for a new field, `0` for an update and stringifies values. |
| `await f.db.hgetall(key)` / `hexists(key, field)` / `hlen(key)` | Field/value object; numeric existence/count. |
| `await f.db.keys(pattern = '*')` | Glob-matched local names in this script's space. |
| `await f.db.keysWithPrefix(prefix = '')` / `prefix(prefix)` | Names with a literal prefix in this script's space. |
| `await f.db.scan(cursor = 0, ...options)` / `hscan(key, cursor, ...options)` | `[nextCursor, entries]`; cursor is a string, `'0'` ends the scan; `MATCH` and `COUNT` are supported. Hash entries are flattened field/value pairs. |
| `await f.db.del(...keys)` / `remove(...keys)` / `hdel(key, ...fields)` | Removed-key/field count. |
| `await f.db.rename(from, to)` | `'OK'`; keeps TTL and overwrites the destination within this script's space. |
| `await f.db.clear(prefix = '')` | Removes this script's matching names; prefix is literal, not a glob. Empty prefix clears this script's space only. |
| `await f.db.atomicUpdate(key, updater, expireSeconds)` | Transactional string update using the latest string or `null`; synchronous updater returns a string to store or `null` to delete. Returns that string/`null`; omitted expiry retains the old TTL. |

A minimal complete command needs no manual ID prefix:

```js
/// visit-counter
// @tip Count invocations of this script
export async function main({child}) {
  switch (child) {
    default:
      const visits = await f.db.incr('visits')
      f.log(`Visits: ${visits}`)
      return `Visits: ${visits}`
  }
}
```

Do not implement a concurrent counter as separate `get` and `set` calls. Use
`incr` or `atomicUpdate`; an async/Promise-returning updater is rejected.
Expired records disappear on access. Collection operations reject `WRONGTYPE`
rather than converting another type.

Other public families are `lpush/rpush/rpop/llen/lindex/lrange/lset/lrem`,
`sadd/srem/smembers/sismember/scard/sscan`, and
`zadd/zrem/zscore/zcard/zrange/zrevrange/zscan`. Their index/score/option details
belong to the selected runtime's `utils/script-db-store.js`, not the old global
`db.js` adapter. Internal synchronous record/transaction helpers are not script APIs.

## Daily and weekly automatic data

Inside a managed handler, `f.dataToday` and `f.dataWeek` are object getters,
not functions or Promises. They select the executing script's local calendar
bucket: today is `YYYY-MM-DD`; a week uses the local date of its Monday, including
at a year boundary and regardless of UI locale. Same script/period/bucket
accesses share the live root object. Different script IDs have separate objects.

A held root or nested proxy keeps its acquisition identity and bucket. After
midnight/Monday, reacquire the getter for the new bucket; an old reference still
targets the old bucket, even when passed to another handler. JavaScript daily
records expire at the local midnight after the following calendar day. On its
first database access each day, the runtime removes older daily records,
including those written by older versions. Pending saves for a retired daily
bucket are discarded, and `atomicDataUpdate` rejects for that bucket. Weekly
records expire 21 days after a successful write. Reading alone does not renew
expiration.

Assignments, deletes, nested changes and array operations (`push`, `splice`,
`sort`, or changing `length`) schedule automatic saving after about one second.
Assigned objects/arrays are cloned into an owned snapshot: later mutating the
original outside object bypasses no save trap and does not change the stored
object. Read/update through the returned proxy. Use ordinary finite JSON values;
assigned valid dates become ISO strings. Functions, symbols, bigints, cycles and
non-plain composites are rejected.

An existing ID loads synchronously; a missing ID initializes asynchronously.
Wait with `await f.flushData(object)` before relying on the loaded values when
initialization may still be pending. Explicitly flush when the command must know
that its changes reached storage. Normal service stops and `f.reStartJs()` drain
pending period data after exit subscribers finish. Forced termination cannot
run this cleanup.

| Call | Contract |
| --- | --- |
| `f.dataSaveState(object)` | Synchronous frozen snapshot: `scriptId`, `period`, `bucket`, `pending`, `saving`, `ready`, `revision`, and `error` (`null` or `{code, message}`). |
| `await f.flushData(object)` | Waits for initialization/current save, then saves pending edits with a revision check; returns a state snapshot or rejects. |
| `await f.retryDataSave(object)` | Retries failed initialization if needed, then flushes retained edits. It does not reload/merge a conflicting database value. |
| `await f.atomicDataUpdate(object, updater)` | Reads the latest persisted object in a transaction, supplies a detached draft, commits, then updates/returns the same live root proxy. Requires no pending live edits and a synchronous updater. |

These calls accept an automatic period object (or its nested proxy), not a plain
object you constructed. Autosave/flush failures report through `f.error`, retain
any pending edits and populate `state.error`; they do not silently discard edits.
A revision conflict rejects with `FAST_STORAGE_CONFLICT`. Blind retries cannot
resolve it; reconcile the competing values explicitly.

For a normal update inside `main`, retain and mutate the proxy:

```js
const day = f.dataToday
await f.flushData(day)
day.events ??= []
day.events.push('preview')
day.summary ??= {count: 0}
day.summary.count += 1
delete day.obsolete
await f.flushData(day)
```

For a concurrent update, change **only the supplied draft** and catch the awaited
operation's failure. Pending live edits, a throwing/async updater, invalid values
and database errors can reject `atomicDataUpdate` without setting
`dataSaveState(object).error`. Checking that field alone does not establish success.

```js
/// daily-counter
// @tip Atomically count today's invocations
export async function main({child}) {
  switch (child) {
    default:
      try {
        const day = f.dataToday
        await f.flushData(day)
        await f.atomicDataUpdate(day, draft => {
          draft.count = (draft.count ?? 0) + 1
          draft.events ??= []
          draft.events.push('preview')
        })
        return `Today: ${day.count}`
      } catch (error) {
        f.error('Daily counter update failed.', false)
        throw error
      }
  }
}
```

An updater may instead return a replacement plain object. Do not mutate the live
`day` proxy or start `flushData` from inside the updater: a detected live change
rejects the transaction and leaves those live edits pending. Transaction rollback
does not undo arbitrary JavaScript or external side effects. Nested proxies held
before a successful root replacement are not refreshed to its new nested values;
read them again from the root.

`f.getCache(key, type = f.CacheType.default)` and `f.setCache(key, value, type)`
are separate, synchronous in-memory cache helpers (30-minute retention). They
are not the durable script store or period data.

## Before the JavaScript service exits

`f.subscribeOnExit(callback)` registers cleanup for a normal Node service stop
or `f.reStartJs()`. It returns an unsubscribe function. The callback receives
`'stop'` or `'restart'`; return a Promise (or use `async`) to make exit wait for
your work. Registration retains the script's execution/storage identity.

Register once in a managed startup script and remove the subscription on
reload/disable, for example in `node-init/save-state.js`:

```js
/** Register application-owned persistence before Node exits. */
export function main() {
  const unsubscribe = f.subscribeOnExit(async reason => {
    await f.db.set('lastExit', reason)
  })
  return {dispose: unsubscribe}
}
```

Subscribers run concurrently; do not depend on their ordering. The runtime
waits for every subscriber, then flushes **all** acquired `dataToday`/`dataWeek`
objects (including retained older buckets and edits made by the subscribers)
and script history. Period data needs no manual subscription. Repeated exit
requests share the same cleanup attempt. A failed restart cleanup rejects and
leaves Node running so pending data can be repaired/retried; a retry runs the
subscribers again. A Host-requested stop reports cleanup failure and exits with
code 1 after all saves have been attempted.

Keep callbacks short, return/await their work, and never request another exit
from inside a callback. Host stop deadlines still apply. Host-only restarts
that preserve Node do not fire this event. Crashes, power loss, direct
`process.exit()` and process termination cannot guarantee cleanup; use explicit
`flushData` when an operation requires immediate durability. This describes
source behavior, not acceptance of an already installed Host/Node combination.

## Files and paths

`f.path` wraps Node's `path`; `f.os` wraps Node's `os`; `f.fs` wraps `fs-extra` with several overrides. Use `f.path.join(f.jsPath, 'assets', 'sample.txt')` for application-relative assets. `f.tempDir()` returns/creates the runtime's temporary directory; a temporary path does not imply deletion afterward.

| Call | Result / behavior |
| --- | --- |
| `await f.readFile(path, options)` | Promisified file read; use `'utf8'` for text, otherwise normally a Buffer. |
| `f.fs.readFileSync(path, options = {encoding: 'utf8'})` | Text by default, unlike Node's default Buffer read. Explicit options can change this. |
| `f.fs.existsSync(path)` | Boolean for a provided path; returns `undefined` for a falsy path. |
| `f.fs.isFile(path)` / `isDirectory(path)` | Synchronous boolean. |
| `await f.readLine(path, callback)` | Calls/awaits `callback(line, lineNumber, readlineInterface)`; line numbers start at 1. Return exactly `false` to stop. |
| `f.join(...paths)` | Synchronous `path.join`. |
| `f.getSuffix(path)` / `getExtension(path)` | Extension without the dot, or `undefined`; recognizes optional row/column suffixes. |
| `await f.download(url, destination)` | Streams an HTTP GET to the destination and waits for the writer; no timeout supplied by this wrapper. Creates/overwrites a file, not its parent directory. |

```js
const file = f.path.join(f.jsPath, 'assets', 'sample.txt')
if (!f.fs.isFile(file)) return
const text = await f.readFile(file, 'utf8')
f.info(text.length + ' characters', true)
```

Keep the asynchronous/synchronous distinction of each underlying `fs-extra` method. In particular, `f.fs.rm(path, isIncludeRoot = true)` is a custom synchronous recursive directory deletion helper, not Node's `fs.rm(path, options)` signature. `f.fs.mkdirSync(path)` ensures nested directories exist. Do not copy deletion examples into a starter or treat missing approval as a reason to use a lower-level filesystem method.

## Optional machine and path settings

These helpers no longer embed an owner's preferred workstation paths or device
selection. Their settings belong to the actual feature using them; declare the
field there and pass it explicitly. An empty default means the documented safe
fallback or no configured action, not an undisclosed global value. This is the
[working-copy ownership addition](sources.md#ownership-remediation-addition).

| Call | Configuration behavior |
| --- | --- |
| `f.workDir({workDirectory = ''})` | Uses an existing absolute override, otherwise the host-resolved desktop or current user's Desktop; does not create that fallback |
| `f.condaActivate({activationScript = ''})` | Returns an explicit existing absolute script path, otherwise checks active Conda and standard system/current-user locations; throws if no usable path is found |
| `f.isPc({targetHostname = ''})` | Case-insensitive exact hostname match; empty selection always returns `false` |
| `f.isEditFast({additionalProjectRoots = []})` | Adds optional absolute roots to runtime/application roots while retaining existing product/editor heuristics; not a general containment/security check |
| `await f.normalizeGotoFilePath(file, hwnd, {sourcePathMappings = {}})` | Applies optional source-prefix → absolute-directory mappings; longest directory-boundary prefix wins |
| `await f.gotoJs(file, {isCurrentWindow, process, hwnd, sourcePathMappings} = {})` | Passes source path mappings to path normalization, then uses existing editor navigation |
| `f.restart({restartScript = ''})` | Requires an explicit existing absolute `.bat`/`.cmd` path and rejects shell metacharacters; missing configuration fails before launch or host exit |
| `await f.speak(text, {speechEndpoint = ''})` | Requires an explicit HTTP(S) endpoint; missing/invalid configuration fails before sending; returns `false` on request failure and `true` on accepted HTTP completion |

Use `dir`, `file`, `list<dir>` and `yaml` fields as appropriate; a source-path
mapping is an object-valued `yaml` setting. A source
mapping changes only its matching prefix; file-URL/version-query normalization
and existing local runtime-dependency mapping still apply. Empty mappings do not
select a former private source directory. Check the resulting target again;
normalization is not proof of containment, existence or permission.

`workDir` and an explicit `condaActivate` path validate absolute form and
existence, not every directory/file-kind or launch precondition. A caller must
verify the actual target. Returning a Conda path does not activate an environment.
`restart` retains its debounced batch-launch/host-exit flow and is not an awaitable
restart-completion API. A successful `speak` HTTP response is not proof that audio
played. Do not exercise these helpers as a documentation or syntax check.

### Editor executable options

`await f.editWithCode(targetPath, isNew = false, options = {})` uses
`options.executable` as an optional per-feature editor choice. Pass that object
as the **third** argument; the second argument remains the new-window boolean:

```js
// Fragment inside a managed feature handler. These variables are supplied
// by that feature's validated target and optional file configuration field.
await f.editWithCode(targetPath, false, {executable: editorExecutable})
```

With no explicit selection, the existing facade/editor setting, `FAST_VSCODE_PATH`
and standard VS Code installation discovery remain the fallback. The helper
requires an existing absolute executable, launches it through `execFile` without
a shell, separates the target with `--`, and uses the Host window activation
helper to focus the editor process and a title matching the target basename.
It resolves after the Host confirms foreground activation, without waiting for
the asynchronous window-state cache, and rejects if focus is not confirmed
within five seconds. This requires the running Fast Host; customized window
titles that omit the target basename cannot match. Foreground confirmation does
not prove an editor plugin connected or an edit succeeded.
A new feature should declare an empty `editorExecutable file`
setting only when it needs an override, rather than modifying shared utility
source or a global machine profile.

### Optional local pronunciation audio

Import `translate(query, isFromLink, options)` and
`formatTranslate(result, {pronunciationAudioDirectory = ''})` from
`fastjs-runtime/utils/translate.js`. These are explicit module exports, not a new
`f.formatTranslate` API. An optional feature-owned audio directory limits lookup
to one dictionary-word `.mp3`/`.wav` filename. Empty or unavailable audio produces
an empty `mp3` path; callers must skip voice dispatch in that case.
`formatTranslate` returns `{mp3, info}` for its dictionary result shape and leaves
other result kinds unchanged. `translate` forwards its third options argument
when formatting related words and can still use existing network translation
services; optional local audio is not a promise of offline translation.

Runtime logs now derive from the configured modern or legacy application-data
root. This does not move or delete old logs, add a new global setting, or authorize
copying log contents. Prefer [feature-owned cache/temp storage](script-configuration.md#owned-data-cache-and-temporary-files)
for new feature outputs.

### Image files and Base64

- `await f.compressBuffer(source, destinationHint)` returns a Buffer. `source` is a path or Buffer; the optional destination extension selects JPEG or PNG output. Unsupported output extensions throw. Without a destination and for Buffer input, output defaults to PNG.
- `await f.compress(source, destination)` writes an image; omitting `destination` overwrites the source. Same-path replacement uses a temporary file. Supply a separate destination when preservation is intended.
- `f.fileToBase64(path)` synchronously returns a data URL; the Buffer form requires an explicit MIME type, e.g. `f.fileToBase64(buffer, 'image/png')`.
- `f.base64ToFile(dataUrl, path)` synchronously writes only `data:image/...` content; other strings are ignored.
- `f.saveBase64Temp(dataUrl, path)` returns a path or `undefined` when no image format is found. An existing destination is not overwritten.
- `f.isImgFile(name)` recognizes lowercase `.png`, `.jpg`, `.jpeg` in this implementation; it is not content validation.

## Text and input formatting

`f.formatInputText(text)` synchronously applies editor indentation and input markers. Leading spaces and the current input indentation can affect output. Use JavaScript template literals for interpolation.

For ordinary transformations, inspect `f.replaceLast`, `f.similarity`, `f.toEnPunctuation`, `f.toCnPunctuation`, `f.hasCnPunctuation`, `f.trimStartLines`, and `f.formatWithIndent`. `f.parseYml(text)` delegates to the runtime YAML parser; `f.yml.stringify(value)` produces YAML. Use standard `JSON.parse`/`JSON.stringify` when the stored contract is JSON.

`f.md5(value)` and `f.hash(text)` are digest helpers for identifiers/cache keys, not password hashing or proof that data is authentic.

## Explicit data-service integrations

The shared MySQL module requires a caller-supplied pool or complete connection
settings. MQTT dependencies and transport helpers belong to the application and
are not bundled with the shared runtime. Neither integration should recover an
owner's former hosts or device configuration. See
[optional integrations](optional-integrations.md) for imports and ownership.

## HTTP, shell, and callback boundaries

- `await f.get(url)` and `await f.post(url, data)` use Axios with an 8000 ms timeout and return only `response.data`; failures reject. They do not expose headers/status through that return value.
- `f.axios` and `f.fetch` are exposed dependencies for richer requests. Verify their installed versions/options instead of assuming browser Fetch or a custom `f.get` options argument.
- `f.cmd(command, callback, options)` is callback-based and returns `undefined`. `callback(error, stdout, stderr)` receives GBK-decoded strings. `await f.cmd(...)` does not wait for the process.
- `f.cmdSync(command)` blocks and returns GBK-decoded output. Exit status 1 is converted to `''`; other thrown failures propagate. Empty output is not reliable success evidence.
- `f.cmdShow(command, title = '[autoClose]', isWaitInput = true)` opens a command window through a generated temporary batch file. Its async wrapper does not await the launched program's exit.
- `f.cmdAdminShow(command, title = '[autoClose]')` requests an elevated shell. It is not an ordinary workaround for permission failures.
- `f.runPy({pyName, pyMethod, ...args}, callback)` publishes a PyFast request and registers a callback; it returns `undefined`, with no completion timeout in this wrapper. It requires the corresponding Python service/API contract.

An explicit Promise adapter is needed if existing code must sequence a callback process API:

```js
// Syntax example only; a live shell command still needs the correct authority.
const output = await new Promise((resolve, reject) => {
  f.cmd('echo example', (error, stdout) => {
    if (error) reject(error)
    else resolve(stdout)
  })
})
```

Never concatenate untrusted strings into shell commands or key scripts. A network helper's availability does not authorize uploading private text, files, or credentials.

## Credentials

`f.credential` exposes Promise-based `get(id, appId = '')`, `exists(id, appId = '')`, `save(id, secret, description = '', appId = '')`, and `remove(id, appId = '')` (`delete` is an alias). The wrapper waits for the authenticated host service and throws on a returned `error`; `get` resolves the secret and `exists` the existence result.

This is a host-vault interface, not permission to create credentials, broaden access, print secrets, or put them in templates. Use it only within an explicitly authorized credential workflow. Do not store secrets in `f.db`, examples, command strings, logs, or repository files.

Sources: [files](https://github.com/mmsan/fastjs-runtime/blob/a2927b4883c904a8a334b064c4f64b3ae322d1d9/utils/f-file.js), [HTTP](https://github.com/mmsan/fastjs-runtime/blob/a2927b4883c904a8a334b064c4f64b3ae322d1d9/utils/f-network.js), [shell callbacks](https://github.com/mmsan/fastjs-runtime/blob/a2927b4883c904a8a334b064c4f64b3ae322d1d9/utils/cmder.js), and [Sources](sources.md).
