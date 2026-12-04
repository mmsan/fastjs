# Runtime fundamentals

Read once when new to FastJS, then choose a leaf from the [authoring index](../authoring/README.md).

## Three responsibilities

1. **FastGoTo Windows host** discovers commands, tracks foreground/clipboard
   context, launches the selected Node application and handles native operations.
   Some native behavior also requires its matching private Core binary.
2. **`fastjs-runtime`** owns initialization, shared utilities, gRPC/message bus,
   editor/browser adapters, dynamic loading and hot reload.
3. **This application** owns user scripts, application packages and named utility
   extensions. An independent personal application is not a dependency.

The host and runtime both load relevant directories from the shared runtime and
selected application. A filename is not a universal override key: discovery and
execution retain physical paths, while some protocol-specific handlers resolve
by name. Check the [particular trigger](../authoring/triggers.md) before relying
on ordering or uniqueness. Keep each module's contract; not every folder exports
or calls `main` in the same way.

## Imports and the `f` facade

This application is an ES module package. Prefer `.js` and named exports.

```js
import {templateGreeting} from '#/utils/f.js'
// For an actual shared module, use fastjs-runtime/<verified-relative-path>.
```

`#/...` resolves relative to the package that contains the import. In this
application it points here; in runtime source it points to the runtime. Do not
copy runtime aliases into unrelated ordinary Node projects.

Runtime `utils/f.js` assembles a stable global `f` from specific modules and
`FAccessors`, then loads the application's `utils/f.js`. Only non-conflicting
named exports are added. The runtime reports conflicts rather than replacing
existing names. The [API catalog](../reference/catalog.md) maps names to owners.
`f.input` is an object with methods, not a callable function. Global `_` is the
runtime's Lodash instance; generated code pasted into another project still
needs that project's own imports/dependencies.

For a new utility, add a uniquely named export to application `utils/f.js`:

```js
export function formatTaskLabel(value) {
  return String(value).trim()
}
```

After initialization callers can use `f.formatTaskLabel(value)`. For reusable
pure application code, explicit imports also make dependencies clear. Do not
import and execute the whole runtime merely to inspect the export.

## Feature identity and configuration

The script-configuration addition discovers metadata without importing features
and validates each feature/library binding and saved configuration before
execution. Valid new scripts follow the default-enabled rule; an explicit
disable remains effective. Missing required settings and identity/type conflicts
block execution and automatic triggers. Source UUIDs and `package.json` →
`fastgoto.libraryId` are stable identities, independent of machine paths and
content hashes. Ordinary scripts need no individual trust/hash approval; the
Host's own protected service admission and licensing remain separate.

Annotated initializers receive saved values through an in-memory loader
transformation. No saved override means the original initializer remains in
control. Keep personal values out of shared source; see
[configuration authoring](../authoring/configuration.md) and the
[versioned source boundary](../reference/sources.md#script-configuration-addition).

## Context is mutable

`f.fast` is the Node runtime's **live environment context**: host observations,
bridge enrichment and runtime caches, not one immutable snapshot per invocation.
Foreground messages replace `currentWindow`; geometry messages can mutate that
same object. Clipboard replacement/expiry can remove fields even from a retained
old payload. Reading a URL accessor reads a short-lived confirmed cache, not a
fresh browser query. See [current-state fields and lifetimes](../reference/core-ui.md#current-state-is-observational).

Command dispatch sets `f.context`, `f.child`, `f.argStr`, numeric/keyword slots
and related process-wide fields. It passes a proxied options object as both the
first argument and `this`; [commands](../authoring/commands.md#invocation-object-and-shared-state)
and [input](../authoring/input.md) describe their different contracts. Invocation
arguments are preferable to rereading shared command globals, but `context` still
references a window object: the dispatcher does not deep-clone or freeze it.

For fixed per-invocation values, copy only the needed primitive fields before the
first `await`; copy nested arrays/objects explicitly if needed. Keep that local
snapshot separate from the live environment. Before typing, clicking or applying
an edit, re-check the intended target and important preconditions; even an
unchanged handle/title is not proof that the correct input field has focus.
Never write application state into `f.fast` or treat shared `f` globals as
request-local storage. Script identity attribution below is a separate mechanism,
not an environment snapshot or renewed permission to act.

## Execution attribution

Managed functional entrypoints carry a script identity separately from mutable
command globals. Ordinary functions in `utils/`, including named application
`f` extensions, inherit their caller. A managed A → B entry temporarily switches
to B and restores A when B returns/rejects, including across `await`.
Importing a helper or directly calling an export does not itself create a managed
entry or switch ownership to that file.

`f.db` uses the identity captured at each operation; `f.dataToday`/`f.dataWeek`
objects retain their acquisition identity and date bucket. See
[storage](../reference/data-files.md#feature-owned-storage). Missing IDs are
persisted on first managed storage use, not by discovery or logging. An unknown
execution context fails storage access instead of borrowing another script or
the explicit project-initialization scope.

The runtime captures registration identity for `once`, `debounce`, `throttle`,
`whenShow`, `subscribe`/`subscribeToFast`, foreground/geometry subscriptions,
`copyUi` callbacks and `runPy` response callbacks. Node async work created inside
the managed context normally inherits it. That attribution is not a renewed
enablement/admission decision or a snapshot of `f.argStr` and window globals.
Keep lifecycle cleanup and current-target checks.

Do not assume arbitrary third-party event emitters, worker threads, other
processes or later calls outside the managed context inherit a script identity.
Utilities should not invent IDs or use internal identity wrappers to manufacture
a storage owner. `f.error` attaches an existing source ID automatically;
output alone never creates one. `f.log` is an alias of `f.info`, not the error
diagnostic pipeline; see [output contracts](../reference/core-ui.md#output-and-ui).

## Await only real completion contracts

Use `async` functions and `await` Promise-returning helpers when order matters.
Many display/notification helpers return immediately. Some native wrappers resolve
on an RPC response or log an error rather than reject; that is not evidence that
a window loaded, a click achieved its goal, or an external operation completed.
Check each [API leaf](../reference/README.md) and inspect the relevant result.
Do not add arbitrary fixed sleeps as the only success criterion.

Key-script text has its own parser and execution rules. It is not JavaScript,
and a returned command string, pasted text and `f.scriptSync(...)` are different
routes. See [key scripts](../reference/key-script.md) only when using that language.

## Loading, registration and reload

- Runtime resolves project modules with versioned file URLs when modification
  times change; top-level module code can run again after an edit.
- Runtime warms `clipboard-cmd` and `code` modules by importing them. Keep module
  import, discovery predicates and suggestion builders free of unintended effects.
- Utility reload rebuilds runtime members on the stable `f` object, preserves
  live host state and reapplies application utilities.
- Editable source mode watches runtime and application; non-editable packaged
  mode does not imply shared-runtime editing is safe. Watch definitions from
  both roots still matter.
- Configuration refresh invalidates affected modules, rebinds watchers and uses
  the current API inventory. Startup listeners need `destroy()` or a returned
  `{dispose()}` cleanup; missing cleanup is reported as restart-required without
  automatically restarting. Source edits are not universal lifecycle restarts.
  See [triggers](../authoring/triggers.md).
- `cmd/demo.js` is a special developer file: the runtime watcher can execute it
  after saving. Use another filename for normal examples and documentation work.

Keep setup/registration in the right lifecycle, return an unsubscribe/cleanup
handle when supported, and design automatic actions to tolerate repeated events.
Do not copy shared listener or hot-reload infrastructure into application scripts.

Sources: runtime `fast.js`, `handlers/js-command.js`, `utils/f.js`,
`utils/f-core.js`, `utils/f-command-state.js`, `utils/f-accessors.js`,
`watch/fast-watch.js`; template [entry](../../fast.js), [types](../../fastjs.d.ts).
See [pinned source links](../reference/sources.md).

