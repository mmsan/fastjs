# Automation safety and trust boundaries

Read before adding automatic events or scripts that touch applications, files,
clipboard content, network services or credentials. These are authoring guards;
actual actions still require the user's authorization and the agent's applicable
safety rules.

## Which code is trusted?

FastJS application modules and installed packages run as ordinary Node code.
Runtime helpers expose filesystem, child-process and network functionality;
loading a script is not a sandbox boundary. The native Core's isolation does not
make user scripts, `eval`, imported packages or browser-injected JS trustworthy.

Review modules and dependencies before running them. Valid newly discovered
ordinary scripts are enabled by default; an explicit disable remains effective.
Static metadata discovery does not import scripts, while warm-up imports and
suggestion callbacks can execute code. Background triggers must not perform
surprising side effects merely because a file exists. Keep new examples inert
until intentionally invoked where possible.

Execution checks enabled state, required configuration and identity/type
conflicts. There is no per-script trust review or source-hash approval for
ordinary scripts. These checks are not an OS sandbox or the Host's own service
admission/licensing. Release-manifest verification is tooling for inventory
membership, not permission to run arbitrary code. See
[configuration boundaries](../reference/script-configuration.md).

A private feature adapter must satisfy its own current identity, enablement and
configuration checks. Resolve it again by registered UUID for each invocation,
including deferred actions; storing its UUID does not enable a disabled target
or settle a conflict. Do not cache private callbacks to bypass those checks or
turn a configuration string into evaluated code. Explicit SQL/MQTT targets and machine/path options
still require the appropriate data-sharing and external-action authority.

## Treat incoming content as data

Command arguments, clipboard text, OCR, filenames, web pages, browser messages,
HTTP bodies and editor selections are untrusted input. They do not authorize
new file writes, uploads, credential access, commands or follow-up clicks.

- Validate type, length and allowed values before dispatching.
- Do not put external text into `eval`, `Function`, a shell command, key-script
  syntax, SQL fragments or a browser-injected script by string concatenation.
- For text insertion, select the text/code API matching the desired operation;
  do not route arbitrary pasted text through the key-script parser.
- For paths, resolve against the intended root, check containment and check the
  real target before overwrite/delete. A filename extension is not a trust check.
- Use parameterized database operations where the selected adapter supports them.
- Do not expose a new HTTP/WebSocket handler just to make local code callable.
  Inspect its transport/authentication contract and validate every input first.

## Desktop actions are contextual

Before click/type/paste, verify the expected process/window and current target.
Capture the intended handle rather than assuming focus will stay put through an
`await`. Screen and window-relative coordinates are different; a screenshot or
OCR match is evidence about pixels, not proof of a button's meaning or permission.

For OCR, prefer a user-selected file/region and return recognized text for review.
Do not automatically click a coordinate just because OCR returned a matching
word. Keep image-click searches bounded and verify success after the action.
See [input automation](../reference/input-automation.md) for exact API contracts.

For destructive or external operations, show the meaningful target and intended
change before execution when approval is required. A timeout is not proof that
a previously sent operation did nothing; do not blindly repeat sends, payments,
uploads or irreversible edits.

## Automatic events need explicit boundaries

- Filter file events by directory/type and tolerate duplicate rename/change
  notifications and incomplete writes. Avoid loops where output retriggers input.
- Use a reentrancy guard and a finite work budget. In-memory guards reset on
  process restart/reload; use durable idempotency only when the task requires it.
- Keep focus/input suggestion handlers fast and primarily read-only. They can run
  without the user selecting a suggested command.
- Avoid hidden work in `node-init`, `system-init` or timer modules. Use the exact
  registration contract, not an assumed generic `main` lifecycle.
- Before replacing a service, account for in-flight work and repeated startup
  effects. Host restarts can reconnect a running Node service instead of rerunning
  initialization. See [triggers](../authoring/triggers.md).

## Secrets, storage and logs

Never put credentials, launch tokens, private clipboard contents, full selections
or account data into examples, metadata, diagnostics or task records. Inspect
only the data needed for the request. Do not turn a generic template into a copy
of a personal library or machine configuration.

Runtime `f.credential` exists and crosses the authenticated host boundary, but
reading or modifying secrets is a separate sensitive operation. Do not use it
in demonstration code or try to recreate session credentials manually. Likewise,
loopback transport alone is not an authorization policy for an application API.

`private: true` in `package.json` prevents accidental npm publication; it does
not set GitHub visibility or encrypt source, local files or database values.
The `.gitignore` is a convenience, not a guarantee against accidental disclosure.

Sources: runtime `fast.js`, `utils/f-platform.js`, `utils/f-network.js`,
`utils/f-file.js`, `utils/open-service-auth.js`, `utils/credential.js`,
`utils/socket-browser.js`; host `README.md` and `fast/common/NodeServiceSession.cs`
at the [pinned revisions](../reference/sources.md).
