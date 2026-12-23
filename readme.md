<a href="https://rising.sh"><picture><source media="(prefers-color-scheme: dark)" srcset="https://rising.sh/brand/rising-sh-dark.svg"><img alt="rising.sh" src="https://rising.sh/brand/rising-sh-light.svg" height="28"></picture></a>

# learn.rising.sh

Courses where you learn by writing and running code, on your own machine. You
read the lessons at <https://learn.rising.sh> and install one tool, `rising`.
Exercises are files you edit in your own editor, and `rising` checks them on
your machine. It needs no account, and once a course is downloaded, no network.
Sign in to keep your progress in your account and see it on the site.

| Course                  | Subject                                                               |
| ----------------------- | --------------------------------------------------------------------- |
| `git`                   | Git for research work, from everyday commits to Git's own source.     |
| `computational-physics` | Physics simulated in Python, from the pendulum to quantum scattering. |
| `qiskit`                | Quantum programs with Qiskit, from a first circuit to IBM hardware.   |
| `numerical-methods`     | Roots, slopes, areas and curves with a few lines of Python.           |
| `numba`                 | Python loops that run at the speed of compiled code.                  |
| `julia`                 | Numerical Julia for people who already write Python or MATLAB.        |
| `react`                 | Interfaces built from components that own their state.                |
| `system-design`         | Services that hold up under load, designed one decision at a time.    |

## Install

On Linux or macOS (on Windows, inside WSL):

```sh
curl -fsSL https://learn.rising.sh/install.sh | sh
```

Run it again to update. Python courses also need
[uv](https://docs.astral.sh/uv/), and `rising` says so when it is missing.

## Use

```sh
rising list git          # the course's exercises
rising next git          # creates the first unsolved exercise here
rising test              # checks it
rising watch             # checks again after every save
```

[docs/cli.md](docs/cli.md) lists every command.

The site runs no code: every check runs on your machine.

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

`mise run build:cli` builds `rising` for this machine into `apps/cli/dist/`.
`mise run dev` runs the site with the working tree's courses. `mise run deploy`
publishes the courses and deploys the site.

## More

[docs/readme.md](docs/readme.md) indexes the manual. To add a course, see
[Add a course](docs/lessons.md#add-a-course).

## License

The code and the courses are under the [Apache License 2.0](LICENSE).
