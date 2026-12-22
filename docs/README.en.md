# FastJS documentation

[中文](README.md) | [English](README.en.md)

If this is your first time using FastJS, start with [Installation and quick start](foundation/setup.en.md): choose an installation method, run `hello`, then create your own command. For the project introduction, see the [home page](../README.en.md).

The navigation below helps developers and AI coding assistants read only what they need. The introductory guides are available in Chinese and English; the detailed API references are mainly in English. Choose documents for your current task; you do not need to read all the source code.

## Find documentation by task

Traverse this page → one relevant topic → the required subsection or source method.
Links are branch choices, not a reading checklist. To discover framework abilities,
read only the [capability map](reference/api-members.md); if you already know the
method, locate its source directly. Stop expanding once the task's contract is known.

| What you want to do | Start here |
| --- | --- |
| Install, connect the template, or troubleshoot startup | [Installation and quick start](foundation/setup.en.md) |
| Understand the host, runtime, application, imports, and global state | [Runtime fundamentals](foundation/runtime.md) |
| Read window, clipboard and URL state; distinguish live context from invocation snapshots | [Environment context](reference/core-ui.md#current-state-is-observational) |
| Choose a script type | [Script authoring index](authoring/README.md) |
| Write search commands or child commands | [Commands](authoring/commands.md) |
| Insert text or code quickly | [Input](authoring/input.md) |
| Display an agent result or launch Antigravity on Windows | [Quick Board patterns](authoring/agent-results.md) · [Windowless CLI setup](authoring/antigravity.md) (Chinese guides with JS examples) |
| Ask a coding agent to build a selection action | [Polish text, preview and apply in Notepad (Chinese guide, JS example)](examples/polish/README.md) · [Copy-only or explicit write-back?](authoring/processing.md#selected-text-actions) |
| Process selections, clipboard content, or code | [Content processing](authoring/processing.md) |
| Respond to hotkey, window, timer, file, or service events | [Triggers](authoring/triggers.md) |
| Add script configuration or turn a script into a reusable feature | [Script configuration](authoring/configuration.md) |
| Use script-owned databases, daily/weekly data, and save operations | [Data and files](reference/data-files.md) |
| Look up configuration binding, compatibility, and publication tools | [Configuration reference](reference/script-configuration.md) |
| Use optional adapters, JSON/YAML, MySQL, or MQTT | [Optional integrations](reference/optional-integrations.md) |
| Find an `f` method | [API index](reference/catalog.md) |
| Scan framework capabilities, then locate a specific method | [Capability-to-source map](reference/api-members.md) |
| Send keys, paste, recognize images, or use coordinates | [Input automation](reference/input-automation.md); read [key script syntax](reference/key-script.md) as needed |
| Find UI, browser, editor, or host calls | [Reference index](reference/README.md) |
| Check the effects of file, network, desktop, and background operations | [Safety boundaries](foundation/safety.md) |
| Check changes without actually running automation | [Verification guide](foundation/verification.md) |
| Verify undocumented interfaces or version differences | [Sources and coverage](reference/sources.md) |

## Start with a small amount of reading

- Ordinary commands: command guide → required API; refer to `cmd/hello.js`. Do not copy an example's ID when creating a new feature.
- Quick input: input guide → relevant output or selection API. Read key syntax only when sending key scripts.
- Background automation: triggers → safety boundaries → required API. First confirm the directory's export and calling conventions.
- Configurable features: script configuration → configuration reference as needed. Keep personal values and credentials out of public source code.
- Unfamiliar methods: API index → owning module → implementation. For calls crossing Node/Windows, also verify the host-side handler.

The template does not depend on the author's personal script library, notes, or machine configuration. Documentation and source coverage are recorded in [Sources and coverage](reference/sources.md). An interface existing in the source does not mean your computer already has the plugins, Core version, or external services it requires.

