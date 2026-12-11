# burning-tokens

`context-vlammen` is a mod for Claude Code: a dark fire theme where flames rise
from the bottom edge once context usage passes 50%, and climb higher as the
context fills up.

## Where it works

The mod installs and loads everywhere Claude Code runs, but the theme and the
flames are only drawn in the Claude desktop app and the mobile app. The
terminal (CLI) and the VS Code / JetBrains extensions do not draw themes or
backdrops, so nothing is visible there.

## Install

At the prompt of a Claude Code terminal session:

```
/plugin install context-vlammen --marketplace dimitritholen/burning-tokens
```

Or from a shell:

```bash
claude plugin install context-vlammen --marketplace dimitritholen/burning-tokens
```

Answer `y` to add the marketplace, then pick a scope.

## Usage

The flames follow the real context usage. To preview a level:

```
/vlammen 75
```

`/vlammen auto` (or `/vlammen` without a value) returns to the real context usage.

## License

MIT, see [LICENSE](LICENSE).
