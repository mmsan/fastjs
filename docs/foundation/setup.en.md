# Installation and quick start

[中文](setup.md) | [English](setup.en.md)

Use this guide to start FastGoTo and run your first JavaScript command. Follow one of the two installation methods.

## Choose an installation method

| What you have | How to proceed |
| --- | --- |
| A complete Windows installer provided by the maintainer, including the matching Node and script components | Follow “Complete installer” below |
| A working FastGoTo installation, and you want to manage or develop your own script source project separately | Follow “Standalone source project” |
| Only this repository, or only the host application's public source code | Obtain a matching complete product first; a source repository is not a complete installer |

Download the complete Windows installer from the [FastGoTo website](https://fastgoto.com/en/). See the [host installation documentation](https://github.com/mmsan/fast/blob/main/docs/online-installation.md) for the installation layout and verification steps.

## Method 1: Complete installer

1. Obtain `FastGoToSetup.exe` from a release channel confirmed by the maintainer. This is an online installer and needs a network connection during installation.
2. Open the installer, follow the Windows prompts to allow installation into the protected program directory, and wait for completion.
3. Open FastGoTo from the Start menu.
4. On its first startup, the complete Node component prepares your script directory: `%LOCALAPPDATA%\FastGoTo\fastjs`. Paste this path into the File Explorer address bar to open it.
5. Continue to “Run your first command” below.

This complete installation uses its bundled Node and public runtime. You do not need to install Node globally, run npm, or set environment variables manually. Keep your scripts in the user directory above; do not modify the public runtime in `Program Files`. Updates preserve existing scripts and changes in the user directory.

If the script directory is not created, confirm that your version includes the complete Node component. Custom projects, portable versions, and older installations may use different directory rules.

## Method 2: Standalone source project

This route is for users who can already run FastGoTo; it does not replace installation of the host application. Core is the computation component supplied with the complete product. You do not need to find its source separately.

Install Node.js **24.19.0 or later** (including npm). Then reopen PowerShell and run `node --version` and `npm --version` to confirm the commands are available. If either command cannot be found, finish installing Node and configuring the command path before continuing.

You do not need to know Git to obtain the source:

1. Open the [fastjs template repository](https://github.com/mmsan/fastjs) and the [fastjs-runtime public runtime](https://github.com/mmsan/fastjs-runtime).
2. Choose **Code → Download ZIP** on each page, then extract the archives. If the maintainer specifies source versions for your product version, use those versions; do not mix incompatible old and new versions.
3. Name the extracted project root folders `fastjs` and `fastjs-runtime` (remove suffixes such as `-main`) and place them in the same parent directory. Opening either directory should show `package.json` directly, without an extra nested folder of the same name.

Place both source directories under the same parent directory. The following example uses `C:\FastGoToProjects`; you can choose your own location:

```text
C:\FastGoToProjects\
├─ fastjs-runtime\
└─ fastjs\
```

Run these commands in PowerShell in order, continuing only after each step succeeds:

```powershell
cd "C:\FastGoToProjects\fastjs-runtime"
npm install
cd "..\fastjs"
npm install
```

The template uses the sibling runtime through `file:../fastjs-runtime`. Installing an npm package with the same name does not replace this step. If PowerShell's script execution policy blocks `npm.ps1`, use `npm.cmd install`.

Right-click the FastGoTo icon in the Windows notification area, open Settings (设置), find the **Node.js** project directory setting, and select `C:\FastGoToProjects\fastjs`. Select the directory containing `fast.js`, `package.json`, and `utils/f.js`, rather than `cmd` or `fastjs-runtime`. The configuration field is `Project.Nodejs` (written as `project.nodejs` in older configuration).

FastGoTo starts and connects to the script service. Do not also run `npm start` to start a second service. If the service is not ready after changing the directory, first confirm there are no running tasks you need to keep, then exit FastGoTo from the tray and reopen it. Check any startup error messages.

## Run your first command

1. Click the FastGoTo icon in the Windows notification area to show the command window. The icon may be in the tray's hidden icons area.
2. Enter `hello`, select the main command (rather than the `upper` child command), and press Enter.
3. You should see `Hello, FastJS!`. You do not need arguments or changes to the example the first time. Finding the command confirms the index works; seeing the greeting confirms the script ran successfully.

The example is in [`cmd/hello.js`](../../cmd/hello.js). Its returned text is generated by `templateGreeting` in [`utils/f.js`](../../utils/f.js). The `upper` child command demonstrates converting the greeting to uppercase.

Valid new scripts are enabled by default. You do not need individual trust approvals or signing keys. Explicit disabling, missing required configuration, identity conflicts, or host service/licensing issues can still prevent execution. To make adjustments, right-click the tray icon and open Script configuration (脚本配置), or select a command and press F1. Follow the specific message shown. See [Script configuration](../authoring/configuration.md) for details.

## Write your own command

First find the script directory you are using:

- Complete installer's default directory: enter `%LOCALAPPDATA%\FastGoTo\fastjs` in the File Explorer address bar, then open `cmd`.
- Standalone source project: open the project directory selected in Settings, such as `C:\FastGoToProjects\fastjs`, then open `cmd`.

Create `my-hello.js` in a text editor and save the following as UTF-8. In Notepad, choose “All files” when saving and confirm the filename is not `my-hello.js.txt`. Do not save it in the public runtime or another template copy that is not selected.

```js
/// my-hello
// @tip My first command

/** Returns a message for FastGoTo to display. */
export function main({child}) {
  switch (child) {
    default:
      return 'My first FastGoTo command ran successfully!'
  }
}
```

After saving, search for `my-hello` in the command window, select it, and press Enter. You should see “My first FastGoTo command ran successfully!”. If it does not appear yet, use the troubleshooting table below to check the current project and index. Your first exercise does not require keyboard remapping or hotkey registration.

Keep the comments at the start of the file, the `main` function, and the `switch (child)` / `default` structure; the host uses them to identify commands. A new script can omit `@id`; the host adds it according to its rules when a persistent identity is first needed. If you copy an existing example to create a new feature, remove the copy's `@id` line and keep the original file's ID unchanged. When modifying the same feature later, do not remove or replace its ID.

Keep `utils/f.js`; if you have no custom utilities, it can contain only `export {}`. Put features directly in their corresponding directories. Subdirectories are allowed; no extra `my/` layer is needed. Next, read the [command guide](../authoring/commands.md) or return to the [documentation index](../README.en.md).

## Troubleshooting

| Symptom | What to check first |
| --- | --- |
| npm installation fails | Stop at the failed step and retain the error message. Check your Node version, network, and current directory. Do not continue configuring the host while installation errors remain |
| Documentation or AI guidance links in the local README do not open | The installer includes only examples and some entry files. Open the [GitHub documentation index](https://github.com/mmsan/fastjs/blob/main/docs/README.en.md) for the full documentation |
| `fastjs-runtime` cannot be found | For a source installation, check that the directories are siblings, that both dependency installations completed in order, and that Settings points to the application directory |
| `hello` or a new command does not appear in search | Check that you edited the currently selected project, saved the file in `cmd/`, retained its comments and function structure, and did not explicitly disable it. If necessary, exit and reopen the host to reload when no tasks are running |
| Required configuration or an identity conflict is reported | Open Script configuration to inspect the specific fields/conflicts. Do not bypass the error by changing an existing ID |
| The command is found but fails to run | Check host and Node startup/execution errors and confirm matching versions. Do not repeatedly start additional Node instances |
| `f` is reported as missing | Do not run `node cmd/hello.js` directly; commands depend on the environment initialized by FastGoTo |
| Changes still produce the old result | Check the actual project path, whether the file was saved, and the supported hot reload scope. Restarting Host does not necessarily restart Node |
| Editor or browser features are unavailable | The relevant plugins/extensions must be ready separately. `hello` itself does not depend on these plugins |

## Additional developer notes

The startup chain is FastGoTo → application `fast.js` → `fastjs-runtime/fast.js`. The host prepares Node's startup identity and communication session. `npm start` (`node fast.js -dev`) is only for the accompanying development workflow; it cannot replace the host's session preparation and exits without a handshake. Do not copy, log, or generate session credentials yourself.

For a complete installation, the host passes `FASTJS_RUNTIME_ROOT` pointing to the protected public runtime. A source installation loads through `node_modules/fastjs-runtime` and identifies the editable runtime from the link. Ordinary users do not need to set these variables manually. Leaving the Node.js project directory empty behaves differently across installation layouts; do not treat it as a universal disable switch.

See [Runtime fundamentals](runtime.md) for the boundaries between hot reload and process reconnection, and the [verification guide](verification.md) for checks. Syntax checks, source inspection, and simulated checks do not replace acceptance checks on a real Windows installation. Do not terminate every `node.exe` process on the machine for troubleshooting.
