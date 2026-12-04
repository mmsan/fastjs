# Input scripts

`input/` contains host-indexed editor-input commands. It is not the `on-input/` suggestion provider, a keyboard hook, or a directory of key-script text files. Use the [command structure](commands.md) for leading metadata and `main`; use [input automation](../reference/input-automation.md) for output helpers and key-script syntax.

## Minimal entrypoint

```js
/// uppercase-text
// @tip Convert the input text to uppercase
export function main({child, argStr}) {
  switch (child) {
    default:
      if (!argStr.trim()) return
      f.input.inputString(argStr.toUpperCase())
      break
  }
}
```

Save this as `input/uppercase-text.js`. Select it through the host's editor-input workflow with text to transform. It writes to the active input target when invoked; inspect it first and only exercise it in an authorized scratch editor. Returning the uppercase string instead would route an informational command result, not perform the intended input replacement.

Keep `switch (child)` and `default` inside `main`, even for this single operation. For language-specific variants, add literal cases and explicit branches; known language case names such as `js` and `py` can also affect host title matching. Never assume all commands are available in all editors.

## Input arguments versus globals

The normal command dispatcher invokes `main(options)` with the same proxy described in [commands](commands.md#invocation-object-and-shared-state): principally `child`, `argStr`, `context`, plus host-supplied request fields. `argStr` is a string, not the parsed argument array. Derived values such as `args`, `lastExpression`, or `surplusNoLastExpression` are not automatically added to `options`.

There are two supported ways to consume parsed input. This is a function-body fragment to place inside `main`, where `argStr` is the current invocation's argument:

```js
const {lastExpression, surplusNoLastExpression} = f.getArg(argStr)
```

This parses the specific invocation string and is preferable when that is the dependency. `f.getArg` is an editor-oriented expression parser, not a shell-argument parser or a full JavaScript parser; inspect it before depending on a corner case. It returns `args`, `argsAll`, `beginSpaceStr`, `lastArg`, `surplusNoLastArg`, `lastExpression`, `surplusNoLastExpression`, `surplusNoArgs`, and `argStrTrim`.

Alternatively, normal `cmd/` and `input/` execution runs `f.initArgStr()` before `main`, populating mutable runtime globals:

| State | Purpose |
| --- | --- |
| `f.argStr`, `f.argStrTrim`, `f.argStrTrimEnd` | Original/normalized argument text |
| `f.args`, `f.argsAll`, `f.arg1` ... `f.arg5` | Parsed argument collections and first values |
| `f.lastArg`, `f.lastExpression` | Last parsed argument/expression |
| `f.surplusNoLastArg`, `f.surplusNoLastExpression`, `f.surplusNoArgs` | Prefix left after removing the relevant parsed suffix |
| `f.beginSpaceStr`, `f.startSpaceStr`, `f.indentSpace` | Indentation-related state |
| `f.isStartSpace`, `f.isStartDoubleSpace`, `f.isEndSpace`, `f.isEndDoubleSpace` | Host query spacing flags; some are `''` when false |
| `f.searchArgs`, `f.searchArgStr` | Search words/segment after the command's leading query portion |
| `f.argStrEnd`, `f.argStrEncode`, `f.argStrEndEncode` | Trailing text and encoded parser state |
| `f.d`, `f.d2`, `f.ds`, `f.has0` ... `f.has29` | Host numeric/keyword matching state |

`f.d` and `f.d2` are numeric slots copied from the Host request's `d`/`d2`;
they are not `f.searchArgs[0]`/`[1]` or numbers parsed from the editor's
`argStr`. Use `f.d ?? 1` for a default that preserves zero, and snapshot both
slots before awaiting. `f.searchArgs` contains search text words, while
`f.searchArgStr` is the first extracted search segment; the runtime derives them
from `f.search` using its leading-token/two-space convention. Choose numeric
slots for numeric options and search words for text; parse `argStr` with
`f.getArg(argStr)` when the editor input is the intended dependency.

`f.argsNoQuotes` is populated conditionally for `isJsCmd`; do not assume it has been refreshed in every input invocation. `f.dStr`/`f.d2Str` are empty strings when their numbers are absent. `f.ds0` ... `f.ds29` contain numeric text for numbered keyword slots. `f.hass` orders matched slot names by query position; `f.hasx` chooses the first match by slot number, not query order.

Use local copies of the values needed for asynchronous work. Ordinary commands can overwrite these globals while you await. The [copy workflow](processing.md#copy-workflow) and [hotkeys](commands.md#hotkey-scripts) skip this ordinary derived-state initialization, so reusing their stale `f.args` is incorrect. Directly importing and calling a function does not recreate a host invocation either.

## Input metadata

Common metadata from [commands](commands.md#host-metadata) applies. Resource-backed titles use [initial `@i18n` metadata](commands.md#localized-command-titles). These additions are specific to the input scanner:

| Syntax | Meaning |
| --- | --- |
| `// @cmd` | Also expose the input command in ordinary command search |
| `// @notCmd` | Branch-level opt-out from the inherited ordinary-command copy; not a general top-of-file switch |
| `// << expression`, `// !<< expression` | Positive/negative parameter-match preferences |
| `// <<< expression`, `// !<<< expression` | Positive/negative required parameter-match fields |
| `// @region Group`, `// @endregion` | Input catalog grouping |
| `// before ➞ after` | Input documentation/example text understood by the scanner |

Argument regexes describe host matching, not replacement expressions or permission checks. They feed candidate selection/ranking; do not promise a specific ranking or that every nonmatch is hidden. Revalidate the actual `argStr` inside `main`.

The input scanner also looks for textual references to `f.isEndSpace`, `f.isEndDoubleSpace`, and `f.searchArgs`/`f.searchArgStr` to set matching capabilities. Preserve these recognizable references when refactoring existing scripts. Moving all checks into opaque helpers can change indexing even when the JavaScript behavior looks equivalent.

## Choose the output API deliberately

- `f.input.inputString(text)` uses the runtime's editor-input pipeline. It can copy/paste or type and interpret runtime markers; it is not a pure string return or a completion promise.
- `f.inputCode(text, isPasteSample)` delegates to `f.input.inputCode` to format indentation and queue the text. Use JavaScript template literals at the call site to interpolate values. It returns the `Input` object before the Host executes the input.
- `f.paste(text)` and `f.scriptSync(script, options)` have their own target and completion semantics. Do not replace one with another only because both can make text appear.
- Use `f.info` or a returned string for a preview. Do not call input APIs in discovery/preview callbacks.

Templates can include runtime markers and placeholder conventions, so do not treat untrusted content as trusted template or key-script source. See [input automation](../reference/input-automation.md) for exact marker, helper, and sequencing contracts and [safety](../foundation/safety.md) before any live action.

## Source anchors

Pinned paths in [sources](../reference/sources.md): host `fast/loader/Input.cs`, `fast/CmdBeanHandler.cs`; runtime `handlers/js-command.js`, `utils/f-command.js` (`getArg`), `utils/f-input-commands.js` (`initArgStr`, `getProxyInThis`), `utils/f-command-state.js`, `utils/f-core.js`, and `utils/input.js`.
