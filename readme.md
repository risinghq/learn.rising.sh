<a href="https://rising.sh"><picture><source media="(prefers-color-scheme: dark)" srcset="https://rising.sh/brand/rising-sh-dark.svg"><img alt="rising.sh" src="https://rising.sh/brand/rising-sh-light.svg" height="28"></picture></a>

# learn.rising.sh

Courses where you learn by writing and running code, on your own machine. You
install one tool, `rising`, and pick a course. Lessons open in your browser.
Exercises are files you edit in your own editor, and `rising` checks them. It
needs no account and no network once installed. Your progress stays on your
machine.

| Course                  | Language | Subject                                                                |
| ----------------------- | -------- | ---------------------------------------------------------------------- |
| `git`                   | English  | Git in a terminal, from daily use to reading its source.               |
| `computational-physics` | Spanish  | Numerical methods: oscillators, pendulums and planets.                 |
| `qiskit`                | Spanish  | Quantum computing with Qiskit, with a project that grows part by part. |

## Install

You need [uv](https://docs.astral.sh/uv/).

```sh
uv tool install --reinstall --python 3.15 https://learn.rising.sh/dl/rising-0.0.0-py3-none-any.whl
```

Run it again to update.

## Use

```sh
rising read git          # lessons, in your browser
rising next git          # creates the first unsolved exercise here
rising test              # checks it
rising watch             # checks again after every save
```

[docs/cli.md](docs/cli.md) lists every command.

The site at <https://learn.rising.sh> is a free read-only copy of the lessons,
with the install command. It runs no code.

## Develop

You need [mise](https://mise.jdx.dev/). It installs the tool versions that
`mise.toml` pins.

```sh
mise run install
mise run check
```

`check` runs the linters, the type checks and the tests. It changes no tracked
file. When one task fails, the others still run to the end. `mise run fix`
applies the safe fixes and the format.

`mise run build:reader` builds the app that `rising read` serves.
`mise run build:site` writes the read-only copy into `web/dist`.
`mise run deploy` builds it for the current commit and publishes it.

## More

[docs/readme.md](docs/readme.md) indexes the manual. To add a course, see
[Add a course](docs/lessons.md#add-a-course).
