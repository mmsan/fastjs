# Sources, versions and coverage

The original API baseline was inspected on **2026-10-07 UTC** at the pins below.
Script identity, configuration, storage and log attribution were rechecked against
the selected local source on **2026-10-12 UTC**. Use the current-source section
for these updates; the older pins do not contain every current contract. Source
inspection is not a claim of live Windows execution or a complete product audit.

## Repository boundaries

| Repository | Pinned revision | Role |
| --- | --- | --- |
| [mmsan/fastjs](https://github.com/mmsan/fastjs/tree/cf0a6d6a28e44776eb5bc0a5702b3fadb1f51b18) | `cf0a6d6a28e44776eb5bc0a5702b3fadb1f51b18` | Template baseline before this documentation change |
| [mmsan/fastjs-runtime](https://github.com/mmsan/fastjs-runtime/tree/a2927b4883c904a8a334b064c4f64b3ae322d1d9) | `a2927b4883c904a8a334b064c4f64b3ae322d1d9` | Shared Node runtime and reusable features |
| [mmsan/fast](https://github.com/mmsan/fast/tree/f585eaa309d4ebcd2df90f4bce0d210e8ca7195f) | `f585eaa309d4ebcd2df90f4bce0d210e8ca7195f` | Windows host, native dispatch, loaders and contracts |
| [Homepage key-script guide](https://github.com/mmsan/fastgoto-home/blob/eda13a8c4ca654ce27e8f40b162a20c058151929/src/content/docs/zh-cn/docs/key-scripts.md) | `eda13a8c4ca654ce27e8f40b162a20c058151929` | Secondary user-facing explanation; native/runtime source controls behavior |

The table records historical review baselines, when these repositories were private.
The current [FastJS template](https://github.com/mmsan/fastjs), [shared runtime](https://github.com/mmsan/fastjs-runtime), and [Windows host source](https://github.com/mmsan/fast) are publicly viewable. Fast Core source remains private.
No personal application, note vault or local machine paths are required to follow
this documentation. Keep examples reusable; do not copy personal code or secrets.

## Environment-context update

The live `f.fast` environment-context documentation was rechecked on
**2026-11-01 UTC** against runtime commit
`f14026a7773c2539a428638c1ecee5b0b57faa6c`, with application documentation based on
`d1d704b22ff20a84762570b5e81ff6cb55960b62`. This is a focused update, not a
replacement pin for all older API topics below.

- [State declarations and URL accessors](https://github.com/mmsan/fastjs-runtime/blob/f14026a7773c2539a428638c1ecee5b0b57faa6c/utils/f-core.js#L120):
  defaults, cached URL validation and timestamp semantics.
- [Window, geometry and handshake writers](https://github.com/mmsan/fastjs-runtime/blob/f14026a7773c2539a428638c1ecee5b0b57faa6c/fast.js#L1222):
  replacement versus in-place mutation, recent windows and host metadata.
- [Clipboard lifecycle](https://github.com/mmsan/fastjs-runtime/blob/f14026a7773c2539a428638c1ecee5b0b57faa6c/handlers/clipboard.js#L35):
  singular `type`, payload replacement, release and five-minute expiry.
- [Browser confirmation path](https://github.com/mmsan/fastjs-runtime/blob/f14026a7773c2539a428638c1ecee5b0b57faa6c/utils/f-chrome.js#L70):
  Host-requested observation and acknowledgement before caching.
- [Command dispatch](https://github.com/mmsan/fastjs-runtime/blob/f14026a7773c2539a428638c1ecee5b0b57faa6c/handlers/js-command.js):
  per-call options, shared command globals and a referenced (not cloned) window.
- [Output implementation](https://github.com/mmsan/fastjs-runtime/blob/705e0165b197e6793246ba43277a0739ddf3c3dd/utils/f-message.js), rechecked on **2026-11-04**:
  `f.log` provides informational UI output plus Host INFO persistence for an
  existing managed script identity; it is not an alias of `f.info`.
  Temporary output remains memory-only and returns its delivery result;
  `f.error` remains the independent source-attributed diagnostic path. This
  supersedes the older log-attribution wording for `f.log` below.

Start at [runtime fundamentals](../foundation/runtime.md#context-is-mutable) or
[current state](core-ui.md#current-state-is-observational). Actual assignments and
accessors control the documented lifetimes; JSDoc navigation alone is not proof
of a populated field or writable public API. Source inspection and offline
Markdown/example checks do not establish deployment, a running-service restart,
Windows-host execution, browser connection or installed-version parity.

## Current identity, storage and logging source

The documentation pass inspected runtime HEAD
`1807f9b1b8d2332b294f17fec650a05e02e377a8` **plus its working-tree changes**, and
application-guide HEAD `36018261c4873b4f1c8be730167b7a8caf053c57` plus the existing
configuration-guide edits. Some implementation files are modified or untracked;
these HEADs alone are not complete source pins for the new storage contract.

Read only the files needed for the requested authoring task. The current-source links below use the moving GitHub `main` branch for cross-repository navigation; they are not immutable pins for the working-tree inspection described above. Prefer the matching installed/local source when available:

- [Metadata parser](https://github.com/mmsan/fastjs-runtime/blob/main/utils/feature-metadata.js):
  declaration binding, `bool` compatibility, `password`, `yaml`/`list<T>`,
  literal defaults and required presence.
- [Feature runtime](https://github.com/mmsan/fastjs-runtime/blob/main/utils/feature-runtime.js) and
  [configuration service](https://github.com/mmsan/fastjs-runtime/blob/main/utils/config-web/service.js):
  default enablement, explicit disable, binding/type conflicts and in-memory overrides.
- [Identity context](https://github.com/mmsan/fastjs-runtime/blob/main/utils/script-identity.js),
  [missing-ID views](https://github.com/mmsan/fastjs-runtime/blob/main/utils/config-web/unidentified.js) and
  [Host-backed controller](https://github.com/mmsan/fastjs-runtime/blob/main/utils/config-web/controller.js):
  first-storage persistent identity resolution and protected reconciliation.
- [Script storage facade](https://github.com/mmsan/fastjs-runtime/blob/main/utils/script-storage.js),
  [SQLite store](https://github.com/mmsan/fastjs-runtime/blob/main/utils/script-db-store.js) and
  [period data](https://github.com/mmsan/fastjs-runtime/blob/main/utils/script-period-data.js):
  Promise APIs, script namespaces, local Monday buckets, autosave, revision conflicts
  and synchronous atomic drafts.
- [Facade](https://github.com/mmsan/fastjs-runtime/blob/main/utils/f.js),
  [startup/dispatch](https://github.com/mmsan/fastjs-runtime/blob/main/fast.js),
  [messages](https://github.com/mmsan/fastjs-runtime/blob/main/utils/f-message.js),
  [timing callbacks](https://github.com/mmsan/fastjs-runtime/blob/main/utils/f-time.js),
  [UI callbacks](https://github.com/mmsan/fastjs-runtime/blob/main/utils/f-ui.js) and
  [Python response callbacks](https://github.com/mmsan/fastjs-runtime/blob/main/utils/f-network.js):
  automatic source attribution and the documented callback boundaries.
- [Command dispatch](https://github.com/mmsan/fastjs-runtime/blob/main/handlers/js-command.js) and
  [derived input state](https://github.com/mmsan/fastjs-runtime/blob/main/utils/f-input-commands.js):
  Host numeric slots versus search words/editor arguments.

The authoring entrypoints remain [configuration](../authoring/configuration.md),
[data and files](data-files.md), [runtime fundamentals](../foundation/runtime.md)
and [core/UI](core-ui.md). This pass changes documentation only. The running main
program has not been deployed/restarted for these changes, and real production
execution is not established by this source review or earlier synthetic checks.
In-progress UI/F1/editor fallback and packaging-diagnostic changes are not new
authoring guarantees. Usage-accounting changes under separate implementation are
also outside this pass; no quota or charge scope is inferred from helper names.

## Script-configuration addition

The configuration guides also describe the coordinated 2026-10-07 working-tree
addition. The baseline revisions above do **not** contain this new contract.
Until the matching implementation is released, inspect the installed or selected
branch's actual files rather than looking for these APIs at the old pins:

- Runtime `utils/feature-metadata.js`: static UUID, annotation, type and default
  parsing; no feature import/evaluation during discovery.
- Runtime `utils/feature-runtime.js`: library identities, inventory, host state,
  override transformation and module-owned storage.
- Runtime `utils/feature-manifest.js`: canonical plaintext inventory and detached
  RSA verification/signing with caller-supplied keys.
- Runtime `fast.js`: public `f.featureSpace`, `f.openFeatureConfiguration`,
  `f.refreshFeatureConfiguration`, loader integration and change notifications.
- Host `fast/common/ScriptFeatureMetadata.cs`, `ScriptConfigurationService.cs`,
  `ScriptTrustManifest.cs`, `fast/tools/ScriptConfigurationWindow.cs` and
  `fast/I18nResources.cs`: metadata,
  persistence, enablement, forms and configuration localization.
- Host `fast/MainWindow.xaml.cs`, command loaders/dispatch and protected Core bridge:
  F1, discovery/automatic-execution gates and validation. Verify these host
  changes together with the runtime; do not pair this runtime with the baseline
  host.

[Configuration authoring](../authoring/configuration.md) and the
[configuration reference](script-configuration.md) are the entrypoints. Their
source-backed API descriptions do not claim live Windows verification or signed
release publication. Ordinary script authors need no individual trust review or
signing key. The matching protected Host/Core transport and Windows source writer
still require integration/installation verification; see
[integration status](script-configuration.md#integration-status).

## Ownership-remediation addition

These topic contracts originated in the later 2026-10-07 ownership work. Inspect
the selected checkout before using them; the old pins and earlier cloud-copy
status do not establish current publication or installed availability. This
documentation pass does not certify a Windows release. The Host/Core integration
boundary above still applies.

Read only the source relevant to the task:

- `utils/feature-runtime.js` and startup `fast.js`: `f.loadFeatureById`, unique
  registered-identity loading and copied-file identity settling before protected writes.
- `utils/json-yaml.js`: reusable conversion mechanics. The complete
  `clipboard-cmd/text/1-json-yml.js` converter belongs to the private application.
- `input/code/lang/spring.js`: explicitly selected private template adapters.
  The complete `clipboard-cmd/text/true-false.js` provider belongs to the private
  application; shared runtime callers must not import either private provider.
- `utils/mysql.js`: explicit-target SQL API; no imported owner hosts resource.
- MQTT transports and their dependencies belong to the application; the shared
  runtime has no `utils/umqtt.js` module.
- `utils/f-file.js`, `f-platform.js`, `f-common.js`, `f-fast.js`, `f-select.js`,
  `translate.js` and `runtime-paths.js`: optional caller-owned machine/path
  settings, editor launch and ordinary data-root-derived logs.

See [optional integrations](optional-integrations.md) and
[optional path settings](data-files.md#optional-machine-and-path-settings).
Private migration values, adapter UUID selections and business schemas are not
part of this documentation or the generic application template.

## Selection actions and preview links

For the agent-assisted text example, the more recent source review used
runtime `637d5dc` (handlers/clipboard.js, handlers/focus.js, fast.js,
utils/f-ui.js, utils/f-input-commands.js, request/copy.js) and Host `b492e4d`
(fast/MainWindow.xaml.cs, fast/CmdBeanHandler.cs, fast/loader/Js.cs,
fast/proto/ExeImpl.cs). These local review points do not assert a specific
published package or installed binary. Check your installed versions if
behavior differs. A CLI response does not establish native paste behavior.

## Read a narrow source slice

The topic pages identify the relevant module. Open that module at its pinned
revision and the matching caller/callee only as needed; do not load an entire
repository to answer a small API question. If source and prose disagree, inspect
the actual version, report the mismatch, and update the affected topic.

### Entrypoints and lifecycle

- Template: [`fast.js`](../../fast.js), [`package.json`](../../package.json),
  [`fastjs.d.ts`](../../fastjs.d.ts), [`cmd/hello.js`](../../cmd/hello.js),
  [`utils/f.js`](../../utils/f.js).
- Runtime [startup and dispatch](https://github.com/mmsan/fastjs-runtime/blob/a2927b4883c904a8a334b064c4f64b3ae322d1d9/fast.js):
  roots, imports, Node initialization, timers, sockets, watchers and HTTP routes.
- Runtime [command handler](https://github.com/mmsan/fastjs-runtime/blob/a2927b4883c904a8a334b064c4f64b3ae322d1d9/handlers/js-command.js),
  [clipboard handler](https://github.com/mmsan/fastjs-runtime/blob/a2927b4883c904a8a334b064c4f64b3ae322d1d9/handlers/clipboard.js),
  [code handler](https://github.com/mmsan/fastjs-runtime/blob/a2927b4883c904a8a334b064c4f64b3ae322d1d9/handlers/code.js),
  [focus handler](https://github.com/mmsan/fastjs-runtime/blob/a2927b4883c904a8a334b064c4f64b3ae322d1d9/handlers/focus.js).
- Host [command scanner](https://github.com/mmsan/fast/blob/f585eaa309d4ebcd2df90f4bce0d210e8ca7195f/fast/loader/Js.cs),
  [input scanner](https://github.com/mmsan/fast/blob/f585eaa309d4ebcd2df90f4bce0d210e8ca7195f/fast/loader/Input.cs),
  [hotkeys](https://github.com/mmsan/fast/blob/f585eaa309d4ebcd2df90f4bce0d210e8ca7195f/fast/loader/HotkeyCmd.cs),
  [copy workflow](https://github.com/mmsan/fast/blob/f585eaa309d4ebcd2df90f4bce0d210e8ca7195f/fast/loader/Copy.cs),
  [scheduled tasks](https://github.com/mmsan/fast/blob/f585eaa309d4ebcd2df90f4bce0d210e8ca7195f/fast/TaskInit.cs),
  [system initialization](https://github.com/mmsan/fast/blob/f585eaa309d4ebcd2df90f4bce0d210e8ca7195f/fast/TaskThread.cs).

### Utility ownership

- [Facade assembly](https://github.com/mmsan/fastjs-runtime/blob/a2927b4883c904a8a334b064c4f64b3ae322d1d9/utils/f.js)
  and [accessors](https://github.com/mmsan/fastjs-runtime/blob/a2927b4883c904a8a334b064c4f64b3ae322d1d9/utils/f-accessors.js)
  establish which names really exist on `f`. Startup adds a few members later.
- Input/state: `utils/input.js`, `f-core.js`, `f-command.js`, `f-command-state.js`,
  `f-input.js`, `f-input-commands.js`, `f-select.js`, `f-keywords.js`.
- Data/files: script-facing `utils/script-storage.js`, `script-db-store.js`,
  `script-period-data.js`; global infrastructure `utils/db.js`, `local-data-store.js`; `f-file.js`, `f-io.js`,
  `f-image.js`, `f-common.js`, `f-string.js`, `f-str.js`, `runtime-paths.js`.
- UI/process/network: `utils/f-message.js`, `f-fast.js`, `f-ui.js`, `f-time.js`,
  `f-platform.js`, `f-network.js`, `cmder.js`.
- Bridges: `utils/editor-bridge.js`, `editor-bridge-live.js`,
  `editor-bridge-focus.js`, `editor-bridge-path.js`, `socket-idea.js`,
  `socket-visual-studio.js`, `socket-vscode.js`, `socket-browser.js`, `f-chrome.js`.
- Authenticated launch/vault: `utils/node-resume.js`, `open-service-auth.js`,
  `credential.js`. These are implementation references, not setup instructions
  to generate or copy credentials.

Paths in this list are relative to the pinned [runtime tree](https://github.com/mmsan/fastjs-runtime/tree/a2927b4883c904a8a334b064c4f64b3ae322d1d9).
The [capability catalog](catalog.md) routes these modules to specific task topics.

### Native behavior and transport

- [Host topic dispatch](https://github.com/mmsan/fast/blob/f585eaa309d4ebcd2df90f4bce0d210e8ca7195f/fast/common/EmitHandler.cs)
  and [dedicated RPCs](https://github.com/mmsan/fast/blob/f585eaa309d4ebcd2df90f4bce0d210e8ca7195f/fast/proto/ExeImpl.cs)
  define native argument/result shapes.
- [Key-script entry](https://github.com/mmsan/fast/blob/f585eaa309d4ebcd2df90f4bce0d210e8ca7195f/fast/F.cs),
  [step preparation/execution](https://github.com/mmsan/fast/blob/f585eaa309d4ebcd2df90f4bce0d210e8ca7195f/fast/CmdBeanHandler.cs),
  [physical key mapping](https://github.com/mmsan/fast/blob/f585eaa309d4ebcd2df90f4bce0d210e8ca7195f/fast/common/utils/InputKeys.cs),
  [shortcut-file loader](https://github.com/mmsan/fast/blob/f585eaa309d4ebcd2df90f4bce0d210e8ca7195f/fast/loader/Shortcut.cs),
  [input contracts](https://github.com/mmsan/fast/blob/f585eaa309d4ebcd2df90f4bce0d210e8ca7195f/FastContracts/InputStepContract.cs),
  [Broker validation](https://github.com/mmsan/fast/blob/f585eaa309d4ebcd2df90f4bce0d210e8ca7195f/FastBroker/CoreClient.InputSteps.cs).
- [Settings/root resolution](https://github.com/mmsan/fast/blob/f585eaa309d4ebcd2df90f4bce0d210e8ca7195f/fast/Settings.cs),
  [session launch](https://github.com/mmsan/fast/blob/f585eaa309d4ebcd2df90f4bce0d210e8ca7195f/fast/common/NodeServiceSession.cs),
  [process identity](https://github.com/mmsan/fast/blob/f585eaa309d4ebcd2df90f4bce0d210e8ca7195f/fast/common/NodeProcessIdentity.cs).

## Coverage limits

The guides cover the template's functional directories, common shared APIs,
service boundaries and source-observed failure/return caveats. The catalog also
points to less-common families, rather than duplicating every export or third-party
library manual. Private Core internals and all external plugin/service behaviors
were not executed or reimplemented here.

Where source exposes a questionable behavior, the guide documents the limitation
instead of silently repairing application code. For example, callback-only helpers,
non-rejecting RPC error paths, reserved no-op registration methods and inconsistent
native result fields must not be presented as robust guarantees.

After runtime/host updates, review the impacted leaf and its source chain. Preserve
useful version notes; don't substitute examples from a personal library for an
unverified new API. [Verification](../foundation/verification.md) describes the
checks permitted without starting real automation.

