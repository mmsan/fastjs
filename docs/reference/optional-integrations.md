# Optional integrations and private adapters

This reference describes the ownership contracts listed in
[Sources](sources.md#ownership-remediation-addition). Check the selected local
implementation and installed version; source inspection does not establish live
Windows/service behavior. Read [configuration authoring](../authoring/configuration.md)
first; the examples below do not authorize any service call or desktop action.

## Keep generic behavior shared

The shared runtime retains reusable JSON/YAML helpers, selected language/UI
snippets and generic text transformations. Application schemas, project conventions,
private SQL routing and game-specific behavior belong to application-owned
features. Split mixed modules by behavior where that is the requested ownership
boundary; do not hide business rules inside string settings. Honor explicit
whole-file decisions: Vue, Wepy, Python and MicroPython are privately owned.
The original complete Python feature stays in the private application without
a separate exception adapter. This pass does not certify that every other shared
module is free of inherited project conventions.

A personal value can become configuration. A private algorithm, schema or
application-specific branch remains code/data owned by that application. Use an
explicit optional adapter only at a real extension point. Do not put executable
code, `eval` strings, private schema text or an owner's adapter UUID in a shared
default. Public source uses an empty adapter selection and retains generic
behavior without a private application dependency.

## Load an optional feature adapter

`await f.loadFeatureById(id)` resolves exactly one registered UUID, checks its
current enablement/configuration, imports that feature and checks those bindings
again. The registry includes feature ID, library ID and relative path. Invalid,
missing, duplicated, disabled, conflicted or incomplete selections fail closed.

The selecting feature and adapter each need a valid current binding and complete
configuration. Saving an adapter UUID does not enable a disabled target or
resolve an identity conflict. The helper returns a module namespace; directly
calling its exports does not automatically switch the caller's storage/log
identity to the adapter. Resolve it again immediately before each dispatch,
including a later menu-click callback; do not retain a function to bypass the
target's current checks. See [execution attribution](../foundation/runtime.md#execution-attribution).
Do not use a file path or a dynamic code string as a substitute for the UUID.

Adapter-interface availability depends on the selecting feature:

| Selector (when implemented) | Required module export | Dispatch contract |
| --- | --- | --- |
| JSON/YAML `schemaAdapterId` | `jsonYamlSchemaAdapter` | Synchronous `matches(context)`, then awaited `handle(context)`; later non-generic menu commands resolve again and call `run(command)` |
| Spring `templateAdapterId` | `springTemplateAdapter` | Synchronous `matches(context)`, then awaited `handle.call(this, context)` at the standard injection branch |
| Text-transform `textTransformAdapterId` | `clipboardTextTransformAdapter` | Synchronous `matches(context)`, then awaited `handle(context)` at the existing transform decision point |

JSON/YAML context is `{json, yml, text, title, fromWindow}`. Spring context is
`{argStr, child, currentWindow}`. Text-transform context is
`{text, isForCode, currentWindow}`. These are invocation data, not permission to
write files or act on another application. Validate the context and current
target. `matches` must return a boolean synchronously; an async function would
return a truthy Promise rather than the expected match result.

Empty selection skips adapter loading. A selected matching adapter owns its
branch, so the generic branch must not also perform the same effect. A private
adapter intended only for delegation should not independently register an
automatic provider that duplicates the action. The shared dispatchers validate
the expected export shape and reject an incompatible configured module.

Sources: runtime `utils/feature-runtime.js`, `utils/json-yaml.js` and
`input/code/lang/spring.js`. The complete JSON/YAML clipboard converter and
text-toggle provider now belong to the private application's `clipboard-cmd/text/`
directory. Their former adapter settings are not shared runtime settings;
the interface descriptions above do not install or connect a private adapter.
No private adapter IDs or business schemas are needed here.

## Shared JSON/YAML helpers

Import from `fastjs-runtime/utils/json-yaml.js`; these exports are not an `f`
namespace. They preserve reusable parsing/formatting mechanics while the caller
owns any application-specific schema or transformation rules.

| Export | Important behavior |
| --- | --- |
| `parseClipboardObject(text)` | Returns `{json, yml, text}` or `undefined`; `yml` is parsed YAML data or `null`, not a boolean |
| `removeStartComment(content)` | Returns text with its leading YAML comment/blank block removed |
| `mixin(sourceObj, targetObj)` | Mutates the target by filling absent properties; not a cloned merge result |
| `fillin(sourceObj, targetObj)` | Mutates the target with source values while retaining its existing key order |
| `toYmlWithComment(json, rule)` | Produces YAML text and mutates its input while applying the helper's comment conventions |
| `editWithYml(json, fileName = 'my.yml', comment)` | Writes a temporary YAML file, opens the editor and queues editor input; not a pure formatter or an editor-completion Promise |

`parseClipboardObject` follows the clipboard converter's detection, quote
normalization and boolean-symbol conventions. It is not a replacement for
`JSON.parse` or a full YAML parser for arbitrary application input. Rule helpers
such as `getMissKeys`, `getOutEnumKeys`, `getMustButNoKeys`, `getNewJson` and
`delNullOrDefaultKeys` accept caller-owned rule data; inspect their actual limited
rule semantics rather than treating them as a general JSON Schema engine.
Clone data when preservation matters, and do not invoke editor/file helpers just
to validate a schema. A private adapter can use these shared mechanics without
moving its schema into shared source.

## MySQL requires one explicit target

Import the named functions from `fastjs-runtime/utils/mysql.js`. They are not
installed as `f.querySql` or `f.runSql` by the shared facade. Importing the module
never reads an application hosts resource, creates a pool or opens a socket.

| Export | Contract |
| --- | --- |
| `validateSqlTarget(target)` | Synchronous validation without connecting; returns nothing on success and throws on invalid configuration |
| `await querySql(sqls, target)` | Executes a string or array of strings sequentially against one explicit target; returns flattened object results |
| `await runSql(sqls, target)` | Same execution/result contract as `querySql` |
| `await runSqlFile(files, target)` | Accepts one path or an array, validates the target, reads UTF-8 SQL files, then executes them |

Supply either a caller-owned object exposing the driver's callback-based
`query(sql, callback)`, or connection settings with explicit nonblank `host`,
`user` and `database`, a string `password`, and optional integer `port` in
1–65535. Keep password settings in the feature's vault-backed `secret` field.
Do not infer a host, database, user, remote mode or business environment from
an owner's former settings. There is no shared hosts-table fallback.

For connection settings the helper creates its own pool, with defaults including
`multipleStatements: true`, `connectionLimit: 10`, `supportBigNumbers: true` and
`bigNumberStrings: true`; explicit settings can override these driver options.
That owned pool closes after success or failure. A supplied pool is borrowed and
remains open for its caller to manage.

Empty SQL input returns `[]` without connecting. Nonempty statements execute in
order. Results are flattened into objects merged with an originating `sql`
property (a returned column named `sql` can replace that property). They can
therefore contain the original statement and private values.
Do not log or export the result wholesale. Driver errors are reported with a
statement index and sanitized code rather than a raw driver message.

These helpers do not provide an automatic transaction, rollback, SQL safety
filter or parameter-values argument. A later statement failure does not undo
earlier effects. For untrusted values, use the driver's verified parameterized
query API with an explicitly managed connection; do not invent a third argument
on these wrappers. Review destructive SQL and destination permissions before
execution. SQL text/file helpers intentionally execute supplied SQL and are not
safe ways to preview unknown input.

The shared clipboard SQL features expose empty host/user/database defaults and
a vault-backed password setting. Application-specific routing and schema rules
remain privately owned; moving those rules out does not remove the generic SQL
features or let an import change their registered enablement/configuration state.

## MQTT is application-owned

The shared runtime and generic starter do not include MQTT or an MQTT transport
helper. The former `fastjs-runtime/utils/umqtt.js` import is no longer available.
An application that needs MQTT must own its dependency and transport module;
do not import another application's private implementation.

Keep broker settings and credentials in the owning configured feature. Importing
its helper should be inert; connect only on an authorized explicit start and
dispose listeners, subscriptions and reconnect timers before replacement. A
live process does not prove broker connection or subscription readiness. See
[startup cleanup](../authoring/triggers.md#node-initialization).
