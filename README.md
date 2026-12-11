# burning-tokens

`burning-tokens` is a mod for the Claude desktop and mobile apps: a dark fire
theme where flames rise from the bottom edge once context usage passes 50%,
and climb higher as the context fills up.

https://github.com/user-attachments/assets/7b67a70d-a5d3-4d15-9154-57b21b389b09

## Where it works

The theme and the flames are drawn only in the Claude desktop app and the
mobile app. Claude Code (the terminal CLI and the VS Code / JetBrains
extensions) does not render the animation: the mod is installed through it,
but nothing is visible there.

## Install

At the prompt of a Claude Code terminal session:

```
/plugin install burning-tokens --marketplace dimitritholen/burning-tokens
```

Or from a shell:

```bash
claude plugin install burning-tokens --marketplace dimitritholen/burning-tokens
```

Answer `y` to add the marketplace, then pick a scope.

## Usage

The flames follow the real context usage. To preview a level:

```
/burn 75
```

`/burn auto` (or `/burn` without a value) returns to the real context usage.

## License

MIT, see [LICENSE](LICENSE).
