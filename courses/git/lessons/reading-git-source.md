# Reading the git source

Git prints a message, and the manual page does not say what triggers it. Three
answers online disagree. The source settles it, because the source is what ran.
Git is written in C, with good names and long comments. You do not need to
understand all of it. You need to find the function that answers your question.

Use your clone from the setup:

```sh
cd ~/git-source
git log -1 --format='%h %s'      # 67ad421 Git 2.53
```

## From a command to its function

Each git command is a `cmd_NAME` function in `builtin/`:

```sh
ls builtin/ | head
git grep -n '^int cmd_reset' builtin/
```

```text
builtin/reset.c:336:int cmd_reset(int argc,
```

The table that maps the name to the function is at `git.c:529`:

```c
static struct cmd_struct commands[] = {
	...
	{ "hash-object", cmd_hash_object },
	...
	{ "reset", cmd_reset, RUN_SETUP },
```

`RUN_SETUP` means the command needs a repository. That is why `git reset` fails
outside one and `git hash-object` does not.

## Watch what git runs

```sh
GIT_TRACE=1 git version
```

```text
21:07:34.330052 git.c:502               trace: built-in: git version
```

The trace names the file and the line. A `run_command` line means git started
another process. A pull is not one program. In the trace-a-pull exercise,
`GIT_TRACE=1 git pull` starts eight: `git fetch`, which starts its own helpers,
and then `git merge FETCH_HEAD`. With `pull.rebase` set, the last step is
`git rebase`.

```figure
pull-trace
```

One step changes with the size of the download. Fetch counts the objects in the
pack header and compares the count with `unpack_limit`, which is 100 at
`fetch-pack.c:41`:

```sh
git grep -n 'unpack_limit' -- fetch-pack.c
```

Below 100, `unpack-objects` writes each object as its own file. Above it,
`index-pack` keeps the download as one pack. The limit is a trade. A pack file
of a few objects has to be opened and searched like any other, and a repository
that fetches often would collect hundreds of them. Loose files cost disk blocks
instead. The 132 objects of the exercise hold 9.5 KB of compressed content, and
loose they fill 940 KB of 4 KB blocks. As one pack they take 13.7 KB, or 28 KB
on disk. `git maintenance` sweeps up after both: `builtin/gc.c:157` repacks at
6,700 loose objects or 50 packs.

Other useful variables:

| Variable                  | What it shows                                      |
| ------------------------- | -------------------------------------------------- |
| `GIT_TRACE=1`             | commands and processes git starts                  |
| `GIT_TRACE_PACKET=1`      | what git says to the server during a fetch or push |
| `GIT_TRACE_PERFORMANCE=1` | how long each step takes                           |
| `GIT_TRACE_SETUP=1`       | how it found the repository and the working tree   |

```exercise
trace-a-pull
```

## Search the code

`git grep` searches the files git tracks, and it is fast:

```sh
git grep -n 'confused by unstable object source data'
git grep -n 'Unstaged changes after reset'
```

Start from a message you saw in the terminal. The message leads you to the
function, and the function to the ones it calls.

To find when and why a line changed:

```sh
git log -L '/^int format_object_header/,+12:object-file.c' --oneline
git blame -L 52,56 builtin/reset.c
```

This works only in a full clone. With `--depth 1` you have a single commit. If
you want the history, run `git fetch --unshallow` and wait a few minutes.

```exercise
read-the-source
```

## Map of the files

| File                   | What it holds                                       |
| ---------------------- | --------------------------------------------------- |
| `git.c`                | entry point and command table                       |
| `builtin/*.c`          | one file per command                                |
| `object-file.c`        | reading and writing loose objects                   |
| `commit.c`             | creating and reading commits                        |
| `refs/files-backend.c` | branches as files, and the reflog                   |
| `commit-reach.c`       | common ancestors and reachability                   |
| `bisect.c`             | choosing the midpoint in bisect                     |
| `Documentation/`       | the `git help` pages, in AsciiDoc                   |
| `t/`                   | thousands of shell tests, a good source of examples |

## Tests as documentation

If you do not know how a command behaves in an odd case, find a test:

```sh
ls t/ | grep reset
git grep -n 'reset --soft' t/t7102-reset.sh | head
```

Each test creates a repository, runs commands and compares the result. It is the
same shape as the exercises in this course.

## Build git

The course does not need it, but it is how you test a hypothesis:

```sh
sudo apt install make gcc libssl-dev libcurl4-openssl-dev zlib1g-dev gettext
make -j"$(nproc)"
./git version
```

Add an `fprintf(stderr, ...)` to a function, build and run. That shows you the
path the code really takes.

## Where a search fails

The source is large. Version 2.53 has 955 `.c` and `.h` files with 426,710
lines, 128 commands in `builtin/` and 1,027 test scripts. A search that misses
leaves you reading the wrong half of it.

- **The message is translated.** A Spanish terminal prints "Cambios fuera del
  área de stage tras el reset:". That text is only in `po/es.po`. Search it
  there, and take the English `msgid` above it to the C code.
- **The message has a placeholder.**
  `Cannot do a soft reset in the middle of a merge.` is written as
  `_("Cannot do a %s reset in the middle of a merge.")`. Search a fixed
  fragment, such as `'in the middle of a merge'`.
- **The hits drown in translations.** `git grep 'Unstaged changes after reset'`
  finds one C file, one test and 19 `.po` files. Add `-- '*.c'` to keep the
  code.
- **The clone is shallow.** `git log -L` and `git blame` need history. A
  `--depth 1` clone answers with a single commit for every line.
- **The line numbers moved.** Each line number in this lesson is from v2.53.0.
  On another version, search the name of the function or the variable instead of
  jumping to a line.
