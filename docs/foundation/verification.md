# Verification without unintended automation

## For ordinary script edits

1. Read the matching [entrypoint contract](../authoring/README.md) and exact API
   leaf. Check metadata, exports, arguments, return types and required bridges.
2. Run `node --check path/to/changed-file.js` for each changed JS file. This checks
   syntax without calling the module or initializing FastGoTo.
3. Use applicable existing project checks. Do not add new tests, test cases,
   test scripts or infrastructure unless explicitly requested.
4. Inspect the diff for unintended configuration, secret, dependency or runtime
   changes. A docs-only task should not change application source.
5. When live execution is authorized and the matching Windows installation is
   available, begin with a bounded non-destructive case and verify the observed
   result. Keep this distinct from static/offline verification.

Do not use `npm start`, import runtime `f.js`, save `cmd/demo.js`, enable watchers,
or execute scripts as a substitute for a syntax check. These can start services
or invoke real application behavior. Do not invent an `npm test`, build or lint
script that is absent from this application's package manifest.

## Configuration-specific review

For configurable features, also inspect the UUID/header placement, matching
simple declaration and type, adjacent `config[field].label/desc` translations,
and absence of personal or sensitive defaults. Ordinary script enablement,
protected Host admission/licensing and release-manifest tooling are separate.

On a matching Windows installation, verify Save/Cancel/reset, intentional
false/zero/empty overrides, masked secret retention/removal, default enablement,
explicit disabled discovery/automatic-trigger exclusion, duplicate-ID diagnostics,
stored-type and moved-identity conflicts, required-field blocking and reload.
Verify that discovery/open/logging do not assign IDs, while first managed storage,
a meaningful Save and confirmed package export use the protected writer with no
shared or temporary fallback.
For a configurable `@cron` field, also verify pre-save validation, blank-disable
behavior, per-file rescheduling and a clear saved-versus-refresh-failed result. Only claim those behaviors were exercised if the host was actually run.
See [configuration authoring](../authoring/configuration.md) for the contract.

## Ownership and optional-integration review

Check that generic cases remain available without a private application, adapter
selections default empty, and each selected adapter's current enablement,
configuration and identity are checked again for the actual invocation. Inspect SQL for explicit destinations and keep its
returned statements private; creating an MQTT controller should not connect until
its authorized start. Verify path/editor options are passed by the owning
feature, with no copied workstation values or private schemas in shared source.

Do not open a database connection, start MQTT, run a restart script or launch an
editor just to check these contracts. Source inspection and documentation syntax
checks do not establish actual Windows/service behavior. Existing tests that
assert removed personal defaults need separately authorized maintenance; do not
add new test cases during a documentation-only pass.

## Existing template check

```sh
node test/packaged-startup.check.js
```

This already-existing check creates a temporary synthetic application/runtime,
checks packaged and local dependency resolution (including paths with spaces and
an import-escape rejection), and removes its temporary directory. It never starts
Fast/Core. It requires the Node APIs supported by the declared engine version.
Its success does not validate Windows input, host authentication, plugin behavior
or a production installation.

## Documentation checks

Use temporary, artifact-free checks for relative links, referenced file existence,
example syntax and changed-file scope. Do not add a permanent checker merely for
this documentation task. Ensure examples distinguish complete modules from
fragments, placeholders from actual values, and source inspection from live use.

Report the checks actually run, their result and any unavailable stage. If only
source review was possible, say so; do not label the automation fully tested.
