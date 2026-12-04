# Script configuration, ownership and release tooling

This page describes the script-configuration addition to the matching runtime
and Windows host. The older source pins elsewhere in the reference predate this
addition; use the [addition's source list](sources.md#script-configuration-addition)
until a matching release is selected. Read the
[authoring guide](../authoring/configuration.md) for annotations and conversion.

## Integration status

This reference follows the current local runtime implementation. Configuration
discovery is static and does not import scripts. Valid new scripts are enabled
by default; an explicit disable remains effective. Required configuration,
identity/type conflicts, Host admission and licensing still constrain execution.

The browser uses production `config-web-dist`. Its HTTP routes and controller
run as source ESM inside the existing Fast JS process and Koa listener. They do
not start another Node process or Vite/HMR server. Runtime script watching and
per-file reload remain application infrastructure.

Record syntax/metadata checks, frontend tests, production builds and actual
Windows Host/Core acceptance separately; success in one does not prove another.

## Source identity

Source `// @id` values use the complete UUID encoded as exactly 22 case-sensitive
Base62 characters, left-padded with `0`, with alphabet
`0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz`. No `@idEncoding`
annotation is needed. For example, `4jRa1EQD56sA5tsFqL6zdx` represents
`9b82c9ba-5827-45f2-a6e0-465a0be2f001`.

The parser also accepts UUID D/N forms and the old `@idEncoding base62` marker.
An unmarked 22-character source token means Base62, not legacy Base64url.
Storage, configuration/credential bindings and manifest IDs retain the original
lowercase D UUID; `package.json` library IDs remain D UUIDs. Changing source
notation must never generate a new identity or rebind existing data.

Guarded live-copy repair accepts fixed-width Base62 with no marker and gives the
copy a fresh UUID while preserving the original. The production watcher enables
this repair after a successful protected inventory establishes the original.
Cold-start ambiguity and UUID D/N copies require manual resolution. Duplicate
IDs block only the affected scripts and their configuration/credential access;
unrelated scripts and configuration startup continue. The complete source scan
still includes both copies, so neither can be mistaken for an absent old owner.

## Public runtime entrypoints

These members are installed by runtime startup, not by importing an arbitrary
application file. They require the matching authenticated host service.

| Call | Contract |
| --- | --- |
| `f.featureSpace(import.meta.url)` | Compatibility helper for a registered module's prefixed data and cache/temp paths; use only with an existing persistent ID, and see its ownership limits below |
| `await f.loadFeatureById(id)` | Loads one uniquely registered, currently enabled feature by UUID; checks before and after import; resolve per invocation for optional adapters |
| `await f.openFeatureConfiguration(file)` | Asks the host to open configuration for that source path or file URL without importing or executing the feature |
| `await f.refreshFeatureConfiguration()` | Refreshes the discovered metadata and host-approved settings snapshot; normal host change notifications already invoke this |

For new ordinary state, prefer automatic [script-owned storage](data-files.md#feature-owned-storage).
Pass only the functional module's own `import.meta.url` to the compatibility
`featureSpace` helper; a utility module URL is not a feature identity. Its data
methods still use the execution identity at each `f.db` call. It is not a way to
capture or switch the owner of a later callback.

A returned adapter module is not a revocable function proxy. Resolve it again
before each invocation, including deferred menu actions, and check the adapter's
own current enablement/configuration. See [optional integrations](optional-integrations.md#load-an-optional-feature-adapter).

`f.hasFeatureConfigValue(moduleUrl, field)` and
`f.featureConfigValue(moduleUrl, field)` are internal loader substitution hooks,
not the recommended authoring API. Annotate the declaration
and retain its initializer instead of calling that hook by hand. Metadata parsing,
source transformation and host synchronization are infrastructure, not utilities
to copy into an application.

Static discovery does not assign missing IDs. Eligible functional files without an ID can have
an in-memory form view and follow the default-enabled rule. First managed storage access, a
semantically changed configuration Save, or an actual confirmed package export may request
durable assignment. The storage resolver waits for protected write confirmation and
identity-only runtime reconciliation before accessing data. Temporary form references never
become database, configuration, credential, or backup keys. Merely logging creates no ID. The
Windows writer now inserts into the verified original object inside a bounded NTFS
transaction, preserving its file ID/ACL and excluding other writes/deletes through committed
readback. The `sourceIdentityAssignment` capability is enabled. Unsupported transactional
filesystems/APIs fail safely without a weaker fallback. Storage fails when identity is unknown
or its durable write is unavailable. It must not invent a shared/temporary namespace. The
source commit and subsequent storage/configuration commit are separate: a later storage
failure retains the verified ID. Retry first refreshes the protected Host snapshot and keeps
revision checks. See the
[authoring workflow](../authoring/configuration.md#identity-authorization-and-reload).

## Host form and manager

Open **Script configuration** for the file tree and form, or press **F1** on a
selected script command to locate its settings. F1 keeps its existing fallback
when the selection is not a recognized script. Opening settings never runs the
source. A normal open first tries a fresh, bounded current-file hint from the
existing VS, VS Code or IDEA bridge. An explicit script/file/F1 field target
wins. The hint must match a loaded functional file; offline/timeout, links,
`utils/`, `fast.js` and outside-root files silently fall back to the list.
The sidebar searches displayed main command names, filenames and stable IDs.
It also retains the original and English main-command names in non-English
interfaces, including Korean. Search normalizes canonically equivalent Unicode
text, so composed and decomposed Hangul match. The list and file tree sort with
the current interface language and numeric order (`file2` before `file10`).
A language change refreshes the list without resetting configuration drafts.
Subcommand aliases have their own search/table; field values and credentials
are never part of this sidebar index.

The page shows the command, relative path, ID, saved state and field metadata.
The script's enabled/disabled preference is distinct from configuration
readiness. New valid scripts are enabled by default; saving an explicit disable
keeps that choice effective.

- Editing a value, alias or enable switch changes a draft. **Save configuration**
  validates and commits the current script's changes in the existing protected
  transaction. It does not change undeclared fields or save another script's draft.
- A per-field restore action deletes only that override after Save. The source
  initializer becomes effective again. Clearing text instead saves `''`; exact
  `0` and `false` values stay overrides.
- Simple values use their existing scalar controls. Lists that fit a legacy
  `list<T>` declaration may use item controls; YAML is available for whole values.
  Nested objects use YAML, checked for safe storage rather than business shape.
- Syntax/type errors prevent Save. Missing required values can be saved as a
  partial configuration, but the script remains **Needs configuration** and
  cannot run until those values are present.
- Cancel discards the current unsaved edit. Switching scripts, importing or
  restoring uses the existing draft-discard confirmation. Confirmed imports
  and restores are separate commits and are not undone by closing the page.
- A post-commit refresh warning means the data was saved, but runtime refresh
  needs attention. Never describe the commit as rolled back or restart silently.

For sensitive fields, the existing masked control shows only stored-value
presence. Leaving it blank keeps the saved secret. Entering a replacement
changes it; the explicit clear/reset action removes its vault override.
Ordinary empty strings have normal override semantics.

### Required configuration

Declare `// @configRequired fieldName` alongside `@config`. An effective
`0`, `false`, `[]` or `{}` counts as present. Missing values, `null`, empty
strings and whitespace do not. A required field can inherit a recognized
nonempty static default. Discovery never evaluates a computed initializer.

Unknown types, duplicate/mismatched declarations and invalid static defaults
produce diagnostics. Unknown mutation fields and incompatible scalar values
are rejected before commit. A stored value affected by a type change must be
corrected or reset and saved; removed fields can remain retained history.

### Command aliases

The **Command names** section allows a main-command alias and aliases for source
subcommands. An alias replaces that entry's search/display name; it is not an
extra keyword added beside the old name. The source name and branch used for
execution remain unchanged. Leave an alias blank and save to use the original
localized name again. Changing a display name does not change the feature UUID.

### Import and export

The page's ordinary JSON export contains saved non-secret overrides, command
aliases, and feature/library/relative-path identity with `format: 1`. It omits
vault secrets, enabled/disabled preferences and script files. Unsaved drafts
are not exported. Review personal paths/endpoints before sharing.

Import previews matching identities and asks for confirmation. It sets/resets
ordinary values and aliases while retaining current enablement and credentials.
Unavailable or conflicted identities are skipped; unknown/secret fields are
rejected. Import is a separate confirmed commit, not canceled by later closing
the surrounding editor.

### Encrypted backup and recovery

Automatic backups use only the selected local directory and the existing Host
recovery-password/key protection. The `.fgbackup` encrypted file envelope is
version 2; its inner configuration document is `{format: 1, records: [...]}`.
The Host encrypts ordinary overrides, aliases, YAML text/type evidence,
enabled preferences and retained inactive records together with the matching
feature-scoped vault secrets. No script source, whole vault, application
settings, licensing state or feature-generated data/cache is included.

The application's `.fastsettings` export is a separate `SettingsModel`
document, not a script-configuration backup. Its current writer emits bounded,
readable UTF-8 JSON; its importer also accepts the earlier password-protected
`FASTCFG1` migration envelope. It does not carry this feature configuration
table or its scoped vault secrets. The two entry points and formats are not
interchangeable. Source: Host `fast/SettingsService.cs` (`ExportPortable`,
`ImportPortable`) and `fast/tools/EditSetting.xaml.cs`.

Default file retention is 10 backups. The 30-day rule applies to inactive
feature/field records, not to every backup file's age.

Set a master recovery password, choose a directory, then automatic backups use
a valid protected backup key for the current local user without repeated
password entry. **Unlock backup** enrolls or restores that Host-managed
backup-purpose key, rather than unlocking a chosen file. Its protected local
cache survives restart while the underlying custody remains valid. Missing
backup enrollment/cache requires unlock; unavailable local custody requires
the existing recovery flow.

Selected-file restoration first tries the current user's existing protected
backup-purpose key. Its key ID must match, and the complete version-2 header
and ciphertext must authenticate before a preview is prepared. A matching-key
authentication failure rejects the file. When the key is unavailable or does
not match, the existing native dialog asks for that backup's recovery password.
Reinstalling, moving computers or losing local custody uses this password
fallback; old files may need the password used when they were created. A valid
unchanged local root can also open an old file whose password wrapper changed.
Inspect the preview and confirm restoration separately.

The selected file remains leased through password retries and the existing
preview/restore lifecycle. Cancellation and failure clear temporary key and
prepared-secret buffers. Previewing does not enroll/repair custody, persist a
credential or change the master password. A previously configured master
password without an existing valid backup-purpose cache still requires the
explicit native unlock flow; the password itself is never cached to automate
that enrollment.

Host `tools/check-configuration-backup-local-recovery.ps1` compiles the current
crypto, format validation, preview lifecycle and Windows file leases into an
isolated net48 check. Custody acquisition, database/session boundaries and
native dialogs are synthetic; it never reads production passwords/settings.
Runtime automatic-backup checks are in
`test/configuration-backup-opt-in.test.mjs`. These checks do not claim a live
Core/custody or native-dialog acceptance run.

The application's `.fastsettings` export is separate: `SettingsService` exports
the application `SettingsModel` as JSON; import also reads an older
password-protected settings format for compatibility. It is not a script
configuration/credential backup and cannot replace `.fgbackup`.

Implementation: `fastjs-runtime/utils/config-web/backup.js`,
`backup-policy.js`, and Host `fast/common/ConfigurationBackupCustody.cs` /
`ConfigurationBackupBridge.cs`. These are source facts, not a claim that a
real backup/password operation was performed.

## Owned data, cache and temporary files

Use [automatic `f.db` and period data](data-files.md#feature-owned-storage) for
new persistent state. `f.featureSpace(import.meta.url)` remains a compatibility
helper; creating it does not resolve a missing script ID. Use it only for an
already identified functional module. Its data keys gain a `feature:<uuid>:`
prefix inside the executing caller's new `f.db` namespace, while cache/temp paths
are derived from the supplied module's UUID. It neither captures a later
callback's owner nor exposes the Host's global database.

It returns:

| Member | Behavior |
| --- | --- |
| `id` | The owning feature UUID |
| `await get(name)` | Reads the feature's ordinary database value; follows `f.db.get` return semantics |
| `await set(name, value)` | Writes an ordinary value under the feature's namespace; serialize structured values explicitly |
| `await delete(name)` | Removes that named ordinary value; follows `f.db.del` semantics |
| `cacheDir` | Path reserved for this feature's replaceable cache |
| `tempDir` | Path reserved for this feature's temporary files |

```js
// Fragment inside the same identified feature's managed handler; no secrets.
const owned = f.featureSpace(import.meta.url)
await owned.set('last-view', JSON.stringify({mode: 'compact'}))
const raw = await owned.get('last-view')
const lastView = raw === null ? null : JSON.parse(raw)
```

The local key prefix is `feature:<uuid>:<name>`, still within the caller's
script-owned database namespace. Old global values with that prefix are not
automatically moved into the new store. Cache and temporary paths are
under the configured data root's `features/<uuid>/cache` and
`features/<uuid>/temp`. Returning a path does not create the directory or promise
automatic cleanup. Use approved filesystem operations when the feature needs it.
Do not hard-code the data root, borrow another feature's UUID or write these
internal keys directly.

This ordinary store is separate from the host-managed configuration overrides.
Do not store a token, password or other secret with `set`, and do not edit the
configuration tables through `f.db`. An ownership namespace prevents accidental
collisions; it is not process isolation from other Node code. For general storage
semantics see [data and files](data-files.md).

## Secrets and configuration persistence

The host's dedicated `config` table uses the feature UUID as its primary key.
Configuration fields belong to that UUID and field name, not a current command.
The stored binding also records library identity and relative path. Same-library
moves use the existing location reconciliation. A UUID bound to another library,
an unverified moved location or a duplicate active identity remains a conflict;
ordinary Save must not reassign its stored values or credentials. Do not generate a replacement UUID merely to
bypass the warning or copy personal values into source.

A still-declared field with an incompatible saved value produces an explicit
configuration conflict. It is not silently replaced by the source default.
Execution stays blocked until a valid correction or reset is saved; ordinary
Save rejects invalid submitted values. Removed fields may remain stored history,
but are excluded from runtime settings. An explicit empty value differs from an
absent override.

The `password` scalar declaration covers passwords, tokens and other sensitive text and uses the host vault
keyed by feature ID and field. The configuration store
retains presence/state, not a plaintext secret. The authorized runtime receives
values needed for execution through its host connection. Do not display those
values, log snapshots, use them in exception text, or export them with metadata.

Use empty source fallbacks for sensitive fields. Never embed a working secret
and rely on a UI mask, repository privacy or static-default filtering to protect
it. A masked field is presentation, not encryption. Creating credentials or
expanding access still needs the user's authorization.

## Official release membership

Release tooling can create a readable plaintext JSON inventory of feature UUIDs
and paths relative to the runtime root, with a detached signature checked against
a separately trusted public key. This is not a prerequisite for ordinary script
execution or first-use storage ID assignment. Valid ordinary scripts are enabled
by default; existing Host admission/licensing and explicit disabled preferences
remain separate. The manifest describes membership, not script-content approval.

The format is exactly:

```json
{"format":1,"libraryId":"2f5a00f6-c59c-46ca-8ce7-79a477df520b","entries":[{"id":"9b82c9ba-5827-45f2-a6e0-465a0be2f001","relativePath":"cmd/report-preview.js"}]}
```

The example feature UUID is illustrative; the library UUID is the shared
runtime identity. The canonical bytes are UTF-8 with no BOM and exactly one
trailing LF. UUIDs are lowercase. Entries
are sorted by `relativePath`, then `id`, using code-unit ordering. Each entry has
only `id` and `relativePath`. Paths use `/`; absolute, traversal, ambiguous Windows
paths and case-insensitive duplicates are rejected. Duplicate UUIDs are also
rejected. Do not reformat the JSON after signing.

`format: 1` is a schema version, not a release counter or anti-rollback policy.
There is no script-content signature in this contract: successful verification
authenticates the inventory's ID/path membership, not every byte of a script.
Review distributed code and dependencies separately. Copying an official UUID
into a different path or library cannot resolve an identity conflict.

### Manifest helper module

Release tooling can import the pure helpers from
`fastjs-runtime/utils/feature-manifest.js`; these are not `f` members:

| Export | Result |
| --- | --- |
| `validateManifestPath(value)` | Boolean canonical-relative-path validation |
| `canonicalizeFeatureManifest(entries, {libraryId})` | Canonical UTF-8 `Buffer`; a library UUID is required |
| `createFeatureManifest(entries, {libraryId})` | The same canonical bytes as a string |
| `parseFeatureManifest(bytesOrText, options)` | Validated `{format, libraryId, entries}`; rejects noncanonical bytes; optional `{libraryId}` checks expected ownership |
| `signFeatureManifest(entriesOrBytes, existingPrivateKey, options)` | Base64 detached signature using a caller-supplied existing RSA private key |
| `verifyFeatureManifest(entriesOrBytes, signature, trustedPublicKey, options)` | Boolean; malformed input, wrong library, invalid keys or signature failures return `false` |

For signing/verifying an entry array, supply `options: {libraryId}`. For existing
canonical bytes, the manifest already contains its library UUID; the optional
expected library ID adds an ownership check.

The signature algorithm is RSA-SHA256 with PKCS#1 v1.5 padding and an RSA key of
at least 2048 bits. The signer does not create keys or write files. The verifier
accepts signature bytes or canonical base64. For official publication, use the
reviewed release issuer; a public key bundled by arbitrary script content does
not establish official membership.

The manifest helpers do not enable a script, change a disabled preference or
supply a Host service/licensing grant. Host release-key packaging and signing
are maintainer workflows, not instructions for ordinary script authors. Do not
generate production signing keys, copy private keys into the repository or
publish a release as part of script creation. An unsigned inventory supplies no
proof of official release membership.

## Source and execution boundaries

The parser discovers declarations without executing source. The runtime validates
host replies, gates feature imports/dispatch and substitutes override expressions
in memory. Source files retain their ordinary JavaScript fallback expressions.
The Host owns configuration/vault persistence, enablement preferences and UI;
its service admission and licensing remain independent of ordinary scripts.

The registered feature categories are `cmd`, `input`, `clipboard-cmd`, `hotkey`,
`copy`, `code`, `request`, `api`, `timer`, `watch`, `focus-cmd`, `on-input`,
`node-init`, `system-init` and `socket-browser`. The runtime's own
`watch/fast-watch.js` and the pure `node-init/full-screen-bridge.js` helper are
infrastructure, not independently managed functional scripts. This does not turn arbitrary utility modules or dependencies into
separately sandboxed features. `system-init` remains the host command-style
autorun route; it is not a Node `node-init` callback.

No documentation example is proof of a live Windows-host result. Verify default
enablement, explicit disable, required configuration and conflicts with the
matching installation before
claiming the feature is fully exercised. Keep static checks and actual host
execution separate, as described in [verification](../foundation/verification.md).
