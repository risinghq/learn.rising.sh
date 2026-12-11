<a href="https://rising.sh"><picture><source media="(prefers-color-scheme: dark)" srcset="https://rising.sh/brand/rising-sh-dark.svg"><img alt="rising.sh" src="https://rising.sh/brand/rising-sh-light.svg" height="28"></picture></a>

# learn.rising.sh

learn.rising.sh is a set of courses where you learn by writing and running code.
Lessons are narrated and animated, with exercises you run on the page, and your
progress is kept per account.

There are two courses, both in Spanish: **Qiskit**, on quantum computing, with
project exercises that grow part by part, and **Física computacional**, on
numerical methods, by simulating oscillators, pendulums and planets.

A third course, [**Git**](courses/git/modules/00-setup.md), is in English and
runs in your own terminal through the [`rising`](docs/cli.md#local-courses)
command. The lessons of Física computacional can be read there too, with
`rising read computational-physics`, and so can Qiskit's, with
`rising read qiskit`.

## Install

You need [mise](https://mise.jdx.dev/). It installs the tool versions that
`mise.toml` pins.

```sh
mise run install
```

This installs the Python and JavaScript dependencies, the browser the tests
drive and the original Qiskit guides.

## Run

```sh
mise run serve
```

This serves the courses at <http://localhost:8810/> and grades your code
exercises on your machine, without accounts. It needs no internet.

A project milestone opens its code exercises in the relevant Qiskit lesson.

## Check

```sh
mise run check
```

This runs the linters, the type checks, the tests and the build check. It
changes no tracked file. When one task fails, the others still run to the end,
so one run shows every failure. `mise run fix` applies the safe fixes and the
format.

`mise run test:integration` also builds the runner image and needs Docker, so
`check` does not run it.

## Deploy

```sh
mise run deploy
```

This publishes your own copy on Cloudflare. [docs/deploy.md](docs/deploy.md)
lists the accounts and values it needs first.

## More

[docs/readme.md](docs/readme.md) indexes the manual. To add a course, see
[Add a course](docs/lessons.md#add-a-course).
