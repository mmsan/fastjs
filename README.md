<h1 align="center"><img src="docs/assets/fastgoto-wordmark.svg" width="300" height="72" alt="FastGoTo"></h1>

<p align="center">
  <a href="https://github.com/mmsan/fast"><img src="https://img.shields.io/badge/Windows-desktop-0078D4" alt="Windows desktop"></a>
  <a href="https://github.com/mmsan/fastjs-runtime"><img src="https://img.shields.io/badge/JavaScript-scripting-F7DF1E" alt="JavaScript scripting"></a>
  <a href="https://github.com/mmsan/fastpy"><img src="https://img.shields.io/badge/Python-scripting-3776AB" alt="Python scripting"></a>
</p>

<p align="center">
  <a href="https://fastgoto.com/en/">Website &amp; Demos</a> | <a href="https://fastgoto.com/en/docs/">User guide</a> | <a href="#environment-setup">Getting started</a> | <a href="https://github.com/mmsan/fastjs/blob/main/docs/README.en.md">Script development &amp; API reference</a>
</p>

<p align="center">English | <a href="README.zh-CN.md">中文</a></p>

**Turn repetitive computer tasks into commands at your fingertips.**

FastGoTo brings commands, quick input, hotkeys, one-key processing, automation and notes to everyday Windows tasks. The main app makes these features easy to find, select and run. Use dynamic JavaScript scripts to build your own commands by combining OCR, image matching, window control and input.

<picture>
  <source media="(max-width: 600px)" srcset="docs/assets/fastgoto-capabilities-mobile-en.svg">
  <img src="docs/assets/fastgoto-capabilities-en.svg" alt="FastGoTo capability map: six everyday capabilities, a main app for finding and running commands, and JavaScript scripts that combine OCR, image matching, Windows operations, files, data and editor or browser integrations.">
</picture>

**For example, turn on-screen content into one input action:** extract text from a screenshot with OCR → organize it as needed → type it into the target window. You can also add image matching to help locate a target and collect repeated copying and clicking into one command, configured for your own environment.

<a name="install-and-run-your-first-command"></a>

## Environment setup

1. Download and install FastGoTo from the [FastGoTo website](https://fastgoto.com/en/). If you only want to use the bundled script library, keep the default settings and skip to step 4. You can skip Git, Node.js, and dependency installation.
2. To use your own script library, make sure Git and Node.js **24.19.0 or later** (including npm) are available in your terminal, then run:

   ```powershell
   git clone https://github.com/mmsan/fastjs.git
   cd fastjs
   npm install
   ```

   If PowerShell blocks `npm.ps1`, use `npm.cmd install`. npm installs the locked version of `fastjs-runtime` automatically, so you can skip cloning the runtime.

3. Open **Settings → Applications and directories → Node.js** and select the folder containing `fast.js` and `package.json`. Exit and reopen FastGoTo. FastGoTo starts the script service, so skip `npm start`.
4. Search for and run the main `hello` command. Once you see `Hello, FastJS!`, create `hello-script`. [Quick start on the FastGoTo website](https://fastgoto.com/en/docs/quickstart/#quick-start).

See the [detailed setup guide](docs/foundation/setup.en.md) for ZIP downloads, reproducible installs with `npm ci`, and troubleshooting.

## Related projects

| Project | Purpose |
| --- | --- |
| This repository, `fastjs` | Your scripts, application dependencies and custom utilities; user onboarding |
| [fastjs-runtime](https://github.com/mmsan/fastjs-runtime/blob/main/README.en.md) | Shared features, utilities, script loading, communication and hot reload |
| [Python scripts](https://github.com/mmsan/fastpy) | Python command scripts used with the main app |
| [FastGoTo host source](https://github.com/mmsan/fast/blob/main/README.en.md) | Product introduction, privacy-related implementation, auditing and source-build comparison |

For JavaScript, the host starts your selected script project, which loads the shared runtime. You do not need the author's personal script library or a separately started runtime. The complete product also needs a matching Core component; see the [privacy guide](https://github.com/mmsan/fast/blob/main/PRIVACY.en.md) for its boundaries.

## What is this repository?

This repository, `fastjs`, is the user starting point and a template for your JavaScript script library: example files and folders you can edit. Start with the included `hello` command, then add your own features. You can also ask an AI coding assistant to follow these docs.

**Scripts require the matching FastGoTo Windows main app.** Downloading this template or installing a similarly named Node package does not replace the complete product. See [Related projects](#related-projects) for the roles of each repository.

## Where do my features go?

| What you want to do | Folder / documentation |
| --- | --- |
| Search for and run a command | `cmd/` · [Commands and subcommands](https://github.com/mmsan/fastjs/blob/main/docs/authoring/commands.md) |
| Insert text or code snippets | `input/` · [Quick input](https://github.com/mmsan/fastjs/blob/main/docs/authoring/input.md) |
| Process selections, clipboard content or code | `copy/`, `clipboard-cmd/`, `code/` · [Processing](https://github.com/mmsan/fastjs/blob/main/docs/authoring/processing.md) |
| React to hotkeys, windows, timers or file events | [Triggers](https://github.com/mmsan/fastjs/blob/main/docs/authoring/triggers.md) |
| Add settings that users can fill in | [Script configuration](https://github.com/mmsan/fastjs/blob/main/docs/authoring/configuration.md) |
| Include local Markdown notes in search | [Content-source examples](https://github.com/mmsan/fastjs-runtime/blob/main/examples/content-sources/README.md) |
| Find a shared utility method | [API catalog](https://github.com/mmsan/fastjs/blob/main/docs/reference/catalog.md) |

Getting-started guides are available in Chinese and English. Detailed developer and AI authoring references are primarily in English. See the [documentation index](https://github.com/mmsan/fastjs/blob/main/docs/README.en.md). Script formats differ between feature directories, so start with the corresponding example.

## Ask AI to help write a script

Open your actual script directory in a coding assistant that can read project files, then copy this prompt. Installed script folders do not contain all developer documentation, so the prompt also includes online entry points:

```text
Please implement the request I describe below in the current FastJS application.
First read this project's AGENTS.md and docs/README.en.md. If those files are missing locally, read:
https://github.com/mmsan/fastjs/blob/main/AGENTS.md
https://github.com/mmsan/fastjs/blob/main/docs/README.en.md
Read the relevant topics and API references for my request. Follow the project guidelines and use existing APIs and directory conventions. If documentation is unavailable, explain what is missing rather than guessing interfaces.
When finished, explain the file locations, how to use the result and which checks you actually performed. Do not execute desktop automation merely to validate it.

My request:
```

## Privacy and security

**The host source code is publicly available for review; Core is closed source and runs in a restricted sandbox.** The host obtains necessary input, sends requests and checks results. Windows permission boundaries restrict Core's direct networking, desktop access and child-process creation.

<picture>
  <source media="(max-width: 600px)" srcset="docs/assets/fastgoto-privacy-mobile-en.svg">
  <img src="docs/assets/fastgoto-privacy-en.svg" alt="FastGoTo privacy architecture: the host, whose source code is publicly available, obtains needed input, sends computation requests to the permission-isolated closed-source Core, and checks the results.">
</picture>

These protections mainly belong to the Windows host and its Broker. This `fastjs` repository is the script template and user starting point; `fastjs-runtime` provides shared script features, loading and communication. The script and runtime source can be inspected and audited. Core's implementation is closed source, so it runs separately in a Windows sandbox with restricted permissions. Read the [script safety boundaries](docs/foundation/safety.md) before running scripts.

Learn about the mechanisms: [Microsoft's AppContainer guide](https://learn.microsoft.com/en-us/windows/win32/secauthz/implementing-an-appcontainer) · [Windows Job desktop and clipboard restrictions](https://learn.microsoft.com/en-us/windows/win32/api/winnt/ns-winnt-jobobject_basic_ui_restrictions). These explain Windows controls, not FastGoTo test results.

This is a separate technical illustration, not policy text or a security audit, and it does not rule out bugs or indirect disclosure. “Windows sandbox” means permission isolation, not a virtual machine; Core can still receive host-supplied data for authorized features.

## Next steps

- Shared utilities are available through global `f`. Put custom utilities in `utils/f.js` without overriding shared names. Keep `export {}` when no extensions are needed.
- Use `#/...` for application imports and `fastjs-runtime/...` for shared modules. Install third-party dependencies in your own independent source project.
- After editing scripts, run the relevant [syntax and other checks](https://github.com/mmsan/fastjs/blob/main/docs/foundation/verification.md). See [runtime fundamentals](https://github.com/mmsan/fastjs/blob/main/docs/foundation/runtime.md) for hot-reload limits.
- Desktop automation can change input, focus, clipboard contents or files. Check the script and target first, follow the [safety boundaries](https://github.com/mmsan/fastjs/blob/main/docs/foundation/safety.md), and do not run scripts from unknown sources.
- Your script repository may contain personal information. `private: true` in `package.json` only prevents accidental npm publication; it does not make your Git repository private.
