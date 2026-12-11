# burning-tokens

`burning-tokens` is a mod for the Claude desktop and mobile apps: a dark fire
theme where flames rise from the bottom edge once context usage passes 50%,
and climb higher as the context fills up.


https://github.com/user-attachments/assets/63b558d0-81f0-4f9f-88b8-dbec512ac5d6


| Context usage | What you see |
| --- | --- |
| Below 50% | No flames, just the dark theme<br>![No flames below 50% context](img/0.png) |
| 50% | Small flames along the bottom edge<br>![Small flames at 50% context](img/50.png) |
| 75% | The fire climbs halfway up the window<br>![Higher flames at 75% context](img/75.png) |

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
