# Key-script language

Key scripts are the Windows host's input language. They are not JavaScript, browser key names, AutoHotkey, or shell commands. Read [input safety and coordinates](input-automation.md) before use. Examples explain syntax; do not run an entire reference table against a real application.

## Spaces and newlines mean different things

| Text | Meaning |
| --- | --- |
| `a` | Press and release the physical A key. |
| `a b c` | Send separate A, B, C keys in sequence; the resulting characters depend on layout/input method. |
| `ctrl a` | One modifier combination: Ctrl plus A. |
| `ctrl shift s` | One combination: Ctrl plus Shift plus S. |
| `"abc"` or `'abc'` | Input the enclosed text, without the outer quote marks. |
| `left (2)` | Repeat the step twice; a space before the integer repetition suffix is required. |
| `sleep 200` or `sleep(200)` | Wait 200 ms. |

Use ordinary half-width spaces between key names, and newlines between actions:

```text
home
shift end
```

This first sends Home and then Shift+End. Do not combine it into `home shift end`: a line containing combination modifiers is interpreted as one combination, using only the first recognized non-modifier key. Likewise, `ctrl shift alt c d` uses C and ignores the later D.

`ctrl+a`, `ctrl+c`, and `ctrla` are not combination syntax. `+` is a physical-key alias, not a connector. Standalone comment lines start with `//`; explanatory arrows in this document are not script syntax.

## Key names and physical aliases

Names are case-insensitive. The host starts with names from the WPF `Key` enum and conditionally adds its explicit aliases. Prefer lowercase for readability.

| Key | Script spelling |
| --- | --- |
| Letters | `a`–`z` |
| Top-row digits | `0`–`9`, backed by `D0`–`D9` |
| Combination modifiers | `ctrl`, `shift`, `alt`, `win` |
| Enter | `enter` is the declared alias for `Return`; verify the installed host's reported key name if unavailable |
| Backspace | `back` or `backspace` |
| Escape | `esc` or `escape` |
| Tab, Space | `tab`, `space` |
| Arrows | `left`, `right`, `up`, `down` |
| Home, End, Delete, Insert | `home`, `end`, `delete`, `insert` |
| Function keys | `f1`–`f12`; the enum also supplies `f13`–`f24` |
| Number pad | `numpad0`–`numpad9`; `add`, `subtract`, `multiply`, `divide`, `decimal` |
| Other names | `pause`, `numlock`, `scroll` (Scroll Lock), `apps` |
| Explicit left/right modifiers | `leftctrl`, `rightctrl`, `leftshift`, `rightshift`, `leftalt`, `rightalt`, `lwin`, `rwin` |

WPF same-value enum names can be environment-sensitive: do not promise both `PageUp`/`Prior`, `PageDown`/`Next`, `CapsLock`/`Capital`, or `PrintScreen`/`Snapshot`. Use the installed host's key-name discovery command when unsure. Do not invent `pgup`, `pgdn`, `bksp`, `del`, `ins`, `control`, `cmd`, `spacebar`, `windows`, `leftcontrol`, or a universal `fn` alias.

### Symbol aliases select a key, not a character

The mapping below is declared by the host. Registration happens only when the target enum name exists in its generated dictionary, so OEM aliases can depend on enum naming.

| Symbol spellings | Physical key |
| --- | --- |
| Backtick, `~` | `Oem3` |
| `1`, `!` | `D1` |
| `2`, `@` | `D2` |
| `3`, `#` | `D3` |
| `4`, `$` | `D4` |
| `5`, `%` | `D5` |
| `6`, `^` | `D6` |
| `7`, `&` | `D7` |
| `8`, `*` | `D8` |
| `9`, `(` | `D9` |
| `0`, `)` | `D0` |
| `-`, `_` | `OemMinus` |
| `=`, `+` | `OemPlus` |
| `[`, `{` | `OemOpenBrackets` |
| `]`, `}` | `Oem6` |
| Backslash, vertical bar | `Oem5` |
| `;`, `:` | `Oem1` |
| Single quote, double quote | `OemQuotes` |
| `,`, `<` | `OemComma` |
| `.`, `>` | `OemPeriod` |
| `/`, `?` | `OemQuestion` |

`!` selects the same key as `1`; it does not add Shift. Use `shift 1` for an explicit Shift combination or `"!"` for literal text. Layout and input method still affect physical-key output.

In particular, `ctrl +` and `ctrl =` both target `OemPlus` with Ctrl and no implicit Shift. Use `ctrl shift +` when Shift is intended. `ctrl add` targets the number-pad plus key instead. Quoted `'ctrl +'` inputs those words/symbols as text.

The combination regular expression does not accept a literal backslash. Use the host-reported OEM key name instead of embedding a backslash in a modifier combination.

## Holding and releasing

An ordinary combination already handles modifier press/release. The pinned host presses needed modifiers in Shift → Ctrl → Alt → Win order, sends the first recognized ordinary key, then releases in reverse order. Normal combinations use RightShift, RightCtrl, RightAlt, and LWin; right Alt can be interpreted as AltGr by some layouts/apps.

For an intentional hold across steps, supply one actual key name and release it in the same script:

```text
press(leftctrl)
a
release(leftctrl)
```

Do not use `press(ctrl a)` or `press(ctrl)`. A script failure is not a guarantee that every explicitly held key/button was released. Do not use separate unrelated invocations as the release plan. Input scripts are not transactions and do not roll back already performed actions.

## Text, waits, mouse, and clipboard

Quoted text is enclosed by one pair of ordinary single or double quotes. Double quoting found in a C# source string can be C# escaping, not syntax to copy into a script. Text input may use clipboard/paste depending on content and target; clipboard preservation is not guaranteed. For JavaScript variable text, prefer the appropriate [text-input helper](input-automation.md#choose-the-input-lifecycle) and inspect its caveats instead of building an executable script by concatenation.

- `waitShow(pattern)` checks foreground title, class name, or process name against a regex for about six seconds. A timeout is not evidence that the target appeared.
- `waitClose(title)` checks for disappearance of an exact window title for about twenty seconds. It also returns from the wait on timeout, without guaranteeing closure.
- `moveto(x,y)` moves to an absolute screen point; `move(x,y)` uses a foreground-window-relative point.
- `click(x,y)` moves to an absolute point and clicks left; `clickLeft` / `clickRight` click at the current pointer.
- `downLeft` / `upLeft` and `downRight` / `upRight` explicitly hold/release buttons; pair them.
- `scroll(-1)` scrolls down; `scroll(1)` scrolls up. Bare `scroll` is the keyboard Scroll Lock name.
- `copy(Hello)` replaces clipboard text; the parentheses hold text, not a JavaScript expression. It does not paste until a separate `ctrl v` step.

Waiting does not lock focus or prove readiness. Do not chain payment, sending, deletion, or other consequential steps after a fixed delay without rechecking. Fixed coordinates and mouse-restoration behavior do not verify a target. The special `copyFromRedis()` host command uses a designated clipboard key; it is not a general arbitrary-key database read.

## JavaScript call and completion

Inside an existing async function, use newlines inside the JavaScript template literal:

```js
await f.scriptSync(`
  home
  shift end
`)
```

A complete generic command must also follow the starter's [command contract](../authoring/commands.md), including its branch structure:

```js
/// key-script-demo
// >> ^notepad$
export async function main({child, context}) {
  switch (child) {
    default:
      if (context?.process !== 'notepad') return
      await f.scriptSync(`
        "Hello"
        left
        "!"
      `)
  }
}
```

Only try this in an intended empty Notepad editor with no selection; it types `Hell!o`. The process check is a coarse safeguard, not proof of current text-field focus. This example is not a global hotkey registration. `// language=HTML`, if used before a template literal, is only an IDE language-injection hint.

`f.scriptSync(script, {isMiniScript, notRebackPoint, stepDelay, allowFromFindChildName} = {})`:

- Defaults skip execution during child-name discovery; `allowFromFindChildName` overrides that guard and should not be used to make catalog scanning perform actions.
- `isMiniScript` affects source-location bookkeeping, not a safe/dry-run mode.
- `notRebackPoint` suppresses pointer-backup/restoration behavior for the request; it does not verify coordinates or lock the target. A recent runtime `timeNotRebackPoint` marker can also enable it.
- A positive numeric `stepDelay` adds waits after eligible lines. Existing sleep/comment lines are treated specially. It is a pacing option, not acknowledgement of an application's state.
- The wrapper removes blank lines, serializes steps with its internal separator, and can insert a short delay between closely spaced calls. Do not author that internal separator yourself.

The public async wrapper returns no native `ok` value. Transport errors and host execution failures reject the Promise. The host stops later input steps/groups when an input step fails, including a `waitShow` timeout; use `await` so subsequent JavaScript also stops on rejection. A successful input result still does not prove that the target application accepted the intended effect.

`f.scriptSyncNoSleep(script)` returns the lower-level callback Promise/response and bypasses some wrapper processing. It rejects the same transport/execution failures. Despite its name/comment, its JS body does not remove explicit `sleep` instructions, and the host can still impose delays; it is not guaranteed to have zero delay.

## `.scs` is a separate host entrypoint

A `.scs` shortcut file contains named key-script bodies, not JavaScript exports. A `///` line names a command; the following lines are its input steps. Files are scoped by their target process name, for example `notepad.scs`, in the host's shortcut storage rather than this application's `cmd/`, `input/`, or `hotkey/` directory.

```text
/// key-script-demo
"Hello"
left
"!"
```

The host loader supports its own multiline-text block syntax with paired backticks. That is distinct from the JavaScript template literal enclosing `f.scriptSync(...)`; do not paste the `.scs` block wrapper into the script string. Saving a `.scs` file does not prove that the host reloaded it. Preserve existing commands and verify the installed host's shortcut loading workflow before trying it.

Sources: [JS wrapper](https://github.com/mmsan/fastjs-runtime/blob/a2927b4883c904a8a334b064c4f64b3ae322d1d9/utils/f-command.js), [physical key/parser implementation](https://github.com/mmsan/fast/blob/f585eaa309d4ebcd2df90f4bce0d210e8ca7195f/fast/common/utils/InputKeys.cs), [native script execution](https://github.com/mmsan/fast/blob/f585eaa309d4ebcd2df90f4bce0d210e8ca7195f/fast/F.cs), and [Sources](sources.md).

## FastGoTo application mapping

The standard function-key names above remain available unchanged. Current FastGoTo roles use F24 for selection processing, F23 for Right Alt, F22 for Right Ctrl, F21 for the Right Alt single-click action, F20 for Menu, F19 for Right Windows, F18 for mouse search and F17 for mouse mode. Right Alt double-click remains F11. Ctrl+F23 restarts Host while Node tasks continue.

`f.isRunningF13`, `EnableShiftF13Shortcuts` and `OpenByAltF13` remain compatibility identifiers for F24 behavior. Standard Windows key constants and persisted settings/RPC field names keep their existing identities. Physical keyboard and mouse-driver mappings are local configuration: verify the installed Host/runtime pair and device mapping before activating changed hotkeys. Keep migration and activation evidence in your private application or local records.
