# Script configuration and reusable features

Read this when turning a personal script into a reusable feature or adding a
configuration field. Keep the script's existing [entrypoint](README.md), command
header and behavior. The implementation belongs in `fastjs-runtime`; the
application supplies its own scripts and user configuration. See the
[configuration reference](../reference/script-configuration.md) for ownership,
release manifests and source-version boundaries.

This guide follows the current local runtime source. Static metadata checks,
frontend tests and production builds are distinct from Windows Host/Core
acceptance; record the checks actually performed. See the
[current integration boundary](../reference/script-configuration.md#integration-status).

## Convert a private script without copying private data

1. Separate reusable logic from owner-specific values. Keep generic behavior in
   the shared runtime. Leave genuinely personal workflows in the application.
2. Replace private folders, filenames, endpoints, account identifiers and other
   settings with declaration-local configuration fields. Use generic defaults
   or empty strings, never a copy of the owner's current values.
3. Preserve an existing feature UUID through edits, moves and renames. A new
   functional script may omit `@id`: the Host writes one persistent 22-character
   Base62 ID when managed storage is first used, configuration is meaningfully
   saved, or a package export is confirmed. Do not copy an example's ID.
4. Add `@config`, `@label` and `@desc` immediately above each simple declaration.
   Do not rewrite the business logic around a second manual configuration API.
5. Put reusable non-secret defaults in source. Enter personal overrides through
   script configuration; they belong to the local configuration database.
6. Use `password` for a password, token or other sensitive text and an empty source
   fallback. The host vault owns its saved value. Do not migrate a real secret
   into source, a YAML resource, an export, logs or an ordinary database value.
7. Use [script-owned `f.db` or period data](../reference/data-files.md#feature-owned-storage)
   for ordinary generated state. Existing `featureSpace` cache/temp helpers have
   [separate limits](../reference/script-configuration.md#owned-data-cache-and-temporary-files).
   Keep configuration, durable output and replaceable cache distinct.
8. Check the diff for personal material, validate syntax and metadata without
   executing the script, then check enablement and configuration in the matching
   Windows host. See [verification](../foundation/verification.md).

Moving source between an application and shared runtime can change its library
binding. Preserve an explicit disabled choice and do not change its UUID to
bypass an identity conflict. Remove an obsolete copy only within the user's
approved scope; two active files with one UUID are a conflict, not overrides.

## Separate values from private behavior

Parameterizing a path or endpoint does not make an application-specific schema,
SQL routing rule, project convention or game action generic. Keep generic
language/UI/conversion branches in shared runtime and move only the private
branches into application-owned features unless the requested ownership boundary
is a whole-file move. Preserve the retained commands and normal input behavior.
Vue, Wepy, Python and MicroPython follow explicit whole-file moves to the
private application. The original complete Python feature is preserved there;
it does not use a separate exception adapter.

Where the shared feature has an adapter hook, declare its adapter UUID setting
with an empty default. Load a selected adapter with
`await f.loadFeatureById(adapterId)` at each invocation and verify its expected
export. The adapter must be uniquely registered, enabled and configuration-ready
under its own UUID/library/path binding. Saving its UUID does not resolve a
binding conflict or enable a disabled target. Do not store an owner's adapter
UUID, executable code string or business schema in a shared default; re-resolve
an adapter before deferred dispatch. See
[adapter and integration contracts](../reference/optional-integrations.md).

Shared utilities are not synthetic global features. The actual calling feature
owns settings such as a SQL target, source-path mapping or editor executable,
and passes them explicitly to the helper. No arbitrary code-evaluation string
or hidden global settings panel is needed.

## Declaration-local metadata

This complete command is inert until invoked and deliberately omits `@id`.
The protected Host writer supplies an ID when needed; preserve it on later edits.
Fill the required output folder before execution.

```js
/// report-preview
// @i18n reportPreview
// @tip Preview the report settings
// @desc Preview report settings without generating files

// @config reportTitle string
// @label Report title
// @desc Title used for generated reports
const reportTitle = 'Report'

// @configRequired outputDir
// @config outputDir dir
// @label Output folder
// @desc Choose where generated reports belong
const outputDir = ''

export function main({child}) {
  switch (child) {
    default:
      return `${reportTitle}: ${outputDir || '(choose an output folder)'}`
  }
}
```

The `/// report-preview` header remains the source command name. Do not add an
`@name` duplicating it. Labels describe individual settings; they do not rename
commands. The metadata parser reads source without importing the module.

For each field:

- Use `// @config variableName type`, then optional `// @label ...`,
  and `// @desc ...`, directly above one matching `const`, `let` or `var`
  declaration. Put `// @configRequired variableName` before the `@config`
  line for required fields. The variable name is mandatory;
  it cannot be inferred from `@config type`. Prefer top-level declarations for
  feature-wide settings. An exported declaration is also supported.
- Use one identifier and, normally, an explicit initializer. Avoid destructuring, several bindings
  in one declaration, computed names, or relying on distant comments.
- Use stable field names. An override is keyed by feature UUID and field name;
  renaming a field creates a different setting unless an explicit migration is
  implemented.
- Keep source labels and descriptions useful on their own. They are the fallback
  when a translation is unavailable. Labels default to the field name.
- Keep existing leading metadata and `switch (child)` indexing conventions.
  Configuration metadata does not replace host command metadata.

An unrecognized declaration or duplicate field produces a diagnostic rather
than a guessed binding. Simple declarations can occur inside a function, but
field names must still be unique across the feature. A `let`/`var` without an
initializer has no static form default; without an override its ordinary
JavaScript value remains `undefined`. Prefer explicit safe initializers.

## Supported types

Values are validated without coercion. A text value `"false"` is not a boolean,
and `"0"` is not a number.

| Type | Value contract |
| --- | --- |
| `string`, `text` | String, including `''`; `text` is an alias for `string` |
| `number` | Finite JavaScript number, including `0` |
| `bool` | `true` or `false`; `boolean` remains a compatible declaration alias |
| `dir`, `file` | Path string without NUL; existence, access and business constraints remain the script's responsibility |
| `date` | `YYYY-MM-DD`, a valid calendar date in years 0001–9999, or `''` |
| `time` | `HH:mm`, optionally `:ss` and 1–3 fractional-second digits after seconds, or `''` |
| `datetime` | Date, `T`, time, optionally `Z` or `±HH:mm` within ±14:00, or `''` |
| `password` | Password, token or other sensitive scalar text stored through the existing host vault |
| `yaml` | One JSON-compatible whole value: string, finite number, boolean, null, array or plain nested object |
| `list<T>` | Normalize to `yaml`; `T` must be a supported non-sensitive primitive (`text`, `bool` and `boolean` are accepted) |

List declarations retain convenient list controls when their scalar elements fit; complex values use the YAML editor. They do not enforce element types, object schemas or business constraints. Use `yaml` for mapping/nested objects and arbitrary structured values. `bool` and `list<bool>` normalize to the existing internal `boolean` and `list<boolean>` evidence, so changing only that spelling does not change a stored value or require backup migration.

The former `secret`, `token` and `map<T>` configuration types are no longer accepted; there is no automatic conversion of existing data. Nested type expressions and password containers are invalid. There are no `enum`, `select`, bare `list`, `@options` or `@default` contracts. A finite set of business choices needs script validation.

```js
// @config accessToken password
// @label Password or token
// @desc Sensitive text held by the existing Host vault
const accessToken = ''
```

YAML accepts one document with unique string mapping keys, finite numbers and
safe JSON values. Aliases and unsafe prototype keys are rejected. Per field:
128 KiB encoded value/text, depth 32, 10,000 value nodes, and 32,768 UTF-16 units
per string. Values/aliases together have a 2 MiB storage limit. No functions,
dates as objects, undefined values, cyclic references or sparse arrays.

For a source path literal, use `'C:/Example/output'` or escape backslashes as
`'C:\\Example\\output'`. In YAML, `path: 'C:\Example\output'` retains
backslashes. These are illustrative paths, not shared personal defaults.

```js
// @config targets yaml
// @label Targets
// @desc Related targets and their options
const targets = {mode: 'preview', paths: [], options: {limit: 0, verbose: false}}
```

The script reads `targets.mode` or `targets.options.limit` normally. The
configuration system stores the whole value; it does not declare those nested
keys as separate settings.

A string initializer for a `yaml` field is YAML source text. Static discovery
and runtime loading parse it with the same safe YAML rules used for saved
configuration. Object and array initializers remain values. Scripts consume
the resulting value directly, without calling `f.yml.parse` again. To configure
raw text for manual parsing, declare a `text` field instead.

## Defaults are inspected, never evaluated for the form

The form can recognize static strings, finite numbers, booleans, and nested
array/object literals that match the declared type. `null` is valid only for
`yaml` (including normalized `list<T>` declarations). Literal parsing does not call functions,
resolve variables, run getters, expand template interpolations or evaluate code.
A dynamic initializer has no extracted form default, so its form value starts
empty. Sensitive fields never expose plaintext defaults to the form.

```js
// @config retryCount number
// @label Retry count
const retryCount = 0

// @config includeHeader bool
// @label Include header
const includeHeader = false

// @config aliases yaml
// @label Short names
const aliases = {summary: 'Summary', detail: 'Detail'}
```

The actual JavaScript initializer remains the runtime fallback, with YAML text
normalized as described above. A computed
initializer is still ordinary code when the enabled, configured script runs with no
saved override; it was simply not executed during discovery. With an override,
the loader substitutes the value in memory without rewriting the source file,
and the original fallback expression is not evaluated.

Presence controls overrides. `false`, `0`, `''`, `[]` and `{}` are valid values
for their matching types. Do not replace the loader with `override || fallback`,
which loses intentional false or empty values. Reset removes an override so the
source initializer becomes effective again; saving an empty string does not
mean reset. A reset is not a promise to erase or undo files the script created.

Read the declared variable directly: `retryCount`, `includeHeader` or
`aliases`. The loader uses `f.hasFeatureConfigValue(moduleUrl, field)` and
`f.featureConfigValue(moduleUrl, field)` internally to substitute initializers.
These hooks distinguish an explicit override from an absent field and return
only the override, not the source fallback; do not call them as a second
authoring API. No override means the original expression runs when its
declaration executes. A `let`/`var` without an initializer remains
`undefined` when no override exists. Assigning a variable later is ordinary
JavaScript and does not save configuration.

## Required values, Save and reset

Put `// @configRequired fieldName` before the field's `@config` line, as in
the `outputDir` example above. It checks whether a value is present.

| Effective value | Override / required behavior |
| --- | --- |
| `0`, `false` | Valid matching scalar override; satisfies required presence |
| `''` or whitespace | Valid optional string override; required value is missing |
| `[]`, `{}` | Valid YAML override; satisfies required presence |
| `null` | Valid YAML override; required value is missing; invalid for scalar types |
| Missing override | Use the source initializer; no initializer means `undefined` |
| Computed initializer | Not evaluated by discovery; supplies no static required/form default |

A required field needs a recognized nonempty static default or an explicit
present override. A computed default cannot prove readiness during discovery.
Incomplete required values can be saved as partial configuration, but execution
and automatic triggers stay blocked with **Needs configuration** until completed.
This is separate from the script's enabled/disabled preference.

Select a script command and press **F1**, or open the **Script configuration**
tool, to edit the browser page without executing the script. Editing values,
aliases or the enable switch changes drafts; **Save configuration** commits
them. A per-field restore icon removes only that override after Save and returns
to the source initializer; clearing text saves an empty string instead. A reset
does not change other fields or undo external effects. Sensitive fields use
their existing masked/vault controls; leaving a saved-secret input blank keeps
it, while the explicit clear/reset action removes its override.

Unknown configuration types or mismatched declarations produce static
diagnostics. Unknown saved field names and wrong scalar values are rejected;
removed fields can remain retained history but are not sent to execution.
Correct or reset a saved value whose type changed, then Save. YAML business
semantics and path/endpoint safety remain the author's responsibility.

## Configure an existing cron schedule

A command that already uses host `@cron` scheduling can bind that value to one
ordinary configuration field. Use the exact whole-value reference below; the
UUID is illustrative. This is an authoring example, not a request to install or
schedule a recurring action.

```js
/// scheduled-report-preview
// @id 6Uyx5AWvD9AgbT8vGXYqLM
// @cron ${schedule}

// @config schedule text
// @label Schedule
// @desc Five-field cron; leave blank to disable scheduling
const schedule = '0 8 * * *'

export function main({child}) {
  switch (child) {
    default:
      return 'Scheduled preview'
  }
}
```

The host reads only the named, declared scalar `string`/`text` field's explicit
override or recognized static literal default. `${schedule}` is not JavaScript
interpolation: expressions, multiple substitutions, surrounding text and
undeclared variables are rejected. A computed default cannot supply a schedule
during discovery; provide a valid override or static string.

Before saving, the host validates the effective value with its existing
five-field cron parser, optionally followed by a year. The example means 08:00
in the host's local time. An empty or whitespace-only value disables that
schedule. Reset removes the override and restores the source fallback.
Invalid input is reported before commit and does not replace a working schedule.
Literal `@cron` values keep their existing meaning.

The schedule is edited as this feature's ordinary declared string field; there
is no global schedule panel or new scheduling engine. Per-file configuration
refresh reindexes and reschedules that feature. A post-commit refresh warning
means the value was saved but scheduling needs attention; it does not mean the
save was rolled back. Recurring execution still requires an enabled feature and
valid configuration and the existing Host admission/licensing. See
[timer boundaries](triggers.md#timers).

## API source-IP access

The HTTP API endpoint (fixed port 9073, or the configured isolated test port) is
local-only by default. Access is granted per API, not to the whole server.
The configuration page and other non-API routes remain local-only.
The existing configuration origin at 127.0.0.2 uses the same port and must
bind before HTTP startup is ready. A binding conflict stops startup;
it never selects another origin or port.

Reusable runtime APIs expose the ordinary script configuration field:

```js
// @config allowedIPs list<string>
// @label Allowed source IPs
// @desc Empty: this PC only. Full IPs and IPv4 octet wildcards; * allows all sources.
const allowedIPs = []
```

Users edit this field in the existing script configuration UI and save, rather
than modifying the public source. Private application APIs may instead declare
one top-level `const allowedIPs = []` without `@config` and edit that array
locally. Do not commit personal addresses to reusable public scripts.

Supported string entries:

- A full IPv4 or IPv6 address matches that source. IPv4-mapped IPv6 is normalized.
- `192.168.3.*` matches all IPv4 addresses with the first three octets shown.
- `192.168.*.*` matches all IPv4 addresses with the first two octets shown.
- Each `*` replaces one entire IPv4 octet; `*.*.*.*` matches IPv4 sources only.
- A single `*` matches **all IPv4 and IPv6 sources, including public addresses**.

An absent declaration or empty list permits this PC only. Every member must be
valid: one malformed entry denies the API, even beside `*`. Domains, CIDR ranges,
partial octets such as `1*`, leading-zero IPv4 octets, shorthand such as
`192.168.*`, IPv6 wildcard expressions, configured scope IDs, and computed
source expressions are not accepted. Private source declarations use literal
arrays of strings. An edited source policy remains denied until ordinary
script discovery refreshes. Exact IPv6 link-local addresses do not identify a
particular network interface; transport scope IDs are normalized for matching.

The runtime uses the real socket peer address, not forwarding headers. A valid
remote rule enables additional same-port listeners on assigned non-loopback
interface addresses, including public/VPN interfaces, so routed or cross-VLAN
clients are not excluded by subnet guessing. Each request still must match
that specific API's rule. Listeners bind actual addresses individually, never
`0.0.0.0` or `::`, to preserve the dedicated loopback listeners. Link-local IPv6
binding retains the operating system's scope identifier. Binding/interface
failures are reported without choosing a different port or broad fallback.
Removing remote access withdraws remote listeners within two seconds; request
authorization is rechecked independently before execution.

**Use narrow rules when possible.** A single `*` removes source-IP restrictions
for this API, not just for the local network. If the port is publicly reachable,
any remote source can attempt that API's operations. IP filtering is not device
identity authentication or encryption. This setting does not configure a
firewall, router, port forward or TLS, and does not guarantee network reachability.

Native HTTP clients use the literal listening IP and port (or `localhost` for
loopback). Mismatched Host headers are rejected. Browser-originated requests
with an Origin or cross-site/same-site/same-origin fetch marker remain rejected,
even with `*`. Configuration isolation, script enablement and independent API
authorization remain effective. The private phone clipboard HTTPS service,
certificate trust and bearer authorization are separate and unchanged.

## Translate configuration labels beside the script

Use the same adjacent resource convention as existing command/tip localization:
`report-preview.js` uses `report-preview.i18n.yml`. Keep configuration strings in
`config[field].label` and `config[field].desc`, with locale maps beneath each.
Do not put them in the general `text` namespace or use a translated field name
as the storage key.

```yaml
defaultLocale: en
cmd:
  reportPreview:
    "@desc":
      fr: Aperçu des paramètres du rapport sans générer de fichiers
config:
  reportTitle:
    label:
      fr: Titre du rapport
      de: Berichtstitel
    desc:
      fr: Titre utilisé pour les rapports générés
      de: Titel für erstellte Berichte
  outputDir:
    label:
      fr: Dossier de sortie
      de: Ausgabeordner
    desc:
      fr: Choisissez le dossier des rapports générés
      de: Ordner für erstellte Berichte auswählen
```

A feature-level `@desc` in the leading header describes the whole feature. Its
translation belongs at `cmd.<ID>."@desc"`, using the parent header’s initial `// @i18n ID` as above; field
descriptions remain under `config[field].desc`.

Keep existing `cmd`/`text` sections and command `tip`/`tips` fields when adding
`config`. Translate only labels/help text, not UUIDs, variable names, type declarations, file paths
or the user's saved values. Locale coverage and fallback follow the host's
localization implementation; adding YAML does not require source execution.

## Identity, authorization and reload

Functional scripts keep one stable UUID. New source notation uses its complete
22-character Base62 representation without `@idEncoding`; UUID D/N forms remain
parse-compatible. Insert `// @id` beneath the original functional header and
preserve it through edits or renames. Static discovery, opening, browsing and
cancelling never assign a missing ID. An eligible missing-ID script can show its
defaults in a session-scoped file view; that reference is never a configuration,
credential, database or backup key. The first managed storage access, including
`await f.db.get(...)` or acquiring `f.dataToday`/`f.dataWeek`, must resolve a
persistent ID through the guarded Host writer before it reads or writes storage.
A semantically changed configuration Save or confirmed package export can also
request that insertion. Logging alone, opening the package preview and cancelling
its filename picker do not. Authors need not hand-write IDs for every new script.
Runtime releases already carry their IDs. Do not use the legacy `f.uuid()`
timestamp helper or a filename/hash as a substitute.

For a missing-ID view, an empty Save, setting a field back to its source default,
resetting an absent override or keeping the default enabled state/empty aliases
does not persist an ID. A real field change, explicit disable or actual alias
change does. Saved `0`, `false` and ordinary `''` remain values when they are real
overrides. Computed initializers are never evaluated to compare defaults.

The writer must preserve UTF-8/BOM/newlines, the original first header and ACL,
and reject changed source or file identity, read-only files and existing invalid
or duplicate IDs. A verified source ID survives a later storage/export failure;
retry must reuse it and retain revision checks. If identity resolution or the
protected write cannot be confirmed, managed storage fails: it must not use a
temporary ID, shared namespace or unprotected source-write fallback. The Windows writer holds the
verified original file in a bounded NTFS transaction with share-read only. It
shifts the suffix and inserts the annotation in that transaction, then validates
the planned bytes, roots and file identity before one commit. The file ID, ACL,
BOM and existing byte ranges are preserved. Other writers, renames and deletes
remain excluded through committed readback. Before commit, cancellation/failure
rolls back without exposing partial bytes. Unsupported transaction APIs or
filesystems fail without a rename/unprotected-overwrite fallback.

Source insertion and configuration storage are separate commits, not one
cross-file/database transaction. If source insertion succeeded but saving the
configuration failed, keep that verified ID. Refresh the protected Host snapshot
by reopening Script configuration through the existing Host entry point
before retrying; retain the original revision checks and never overwrite a newer
configuration. Cancelling a package preview or filename picker requests no ID
write; the confirmed export phase performs the insertion.

This strict writer depends on the Windows NTFS transaction APIs. Microsoft
[recommends investigating alternatives to TxF](https://learn.microsoft.com/en-us/windows/win32/fileio/deprecation-of-txf),
so an unavailable API/filesystem must remain an explicit failure, and supported
Windows targets require the isolated native acceptance checks.

Keep `package.json` → `fastgoto.libraryId` stable for the same library, including
when moving its root directory. Duplicate active feature/library IDs are
diagnosed. Editing a command name or display alias does not change identity.
A field rename creates a different settings key; no automatic field migration
is implied. Same-library file moves use the existing location reconciliation.
A feature UUID bound to another library is a conflict requiring an explicit
resolution. Copy handling must give a proven new copy its own UUID; do not
regenerate the original or silently rebind stored data.

Valid newly discovered ordinary scripts are enabled by default, including
registered functional files with no ID. There is no per-script trust review,
source-hash approval or author-created signing-key requirement. An explicit disable
remains effective and excludes the feature from ordinary commands and automatic
triggers. Missing required configuration, identity conflicts, or configuration
needing adjustment still block execution. Configuration does not bypass existing
Host service admission or licensing. The enabled feature runs ordinary Node
code; this is not an OS sandbox.

Changing a declared type retains the saved value for correction/reset rather
than silently discarding it. Removed fields remain stored history but are not
returned to execution. Background features should keep safe inactive defaults;
an empty watcher path must not become the current directory or a broad target.

Configuration changes use the existing per-file refresh and hot-reload paths:
refresh the snapshot, invalidate the affected module and cached callbacks, and
reload its declarations for subsequent calls. A top-level initializer is read
again when that module reloads; a function-local initializer is read when its
declaration executes. This is separate from frontend development HMR.

Persistent startup listeners need cleanup. For `node-init`, return an object with
`dispose()` from `main`, or export `destroy()` / `dispose()`. Cleanup is awaited
before reinitializing an enabled feature; disabling cleans up without restarting
it. Tracked `system-init` work also needs cleanup. If an already-running startup
feature has none, report an explicit restart requirement; never restart the
service silently. See the [trigger lifecycle](triggers.md#node-initialization).

Existing promises and already-issued OS/service effects cannot be automatically
undone. Host UI, encrypted backup scope, and exact public APIs are in the
[configuration reference](../reference/script-configuration.md).

## Configurable editor executable

The shared temporary-file editor commands declare `editorExecutable` as a `file` setting. They pass it to `f.editWithCode(targetPath, isNew, {executable: editorExecutable})`; the existing two-argument form remains valid. An empty setting falls back to the explicit `FAST_VSCODE_PATH` environment value, then standard per-user/system VS Code installation locations. A missing executable produces an actionable error. Launch uses an executable and argument array, never JavaScript file association or a shell command. Preserve an owner's previous custom executable as a local configuration value rather than placing it in shared defaults.
