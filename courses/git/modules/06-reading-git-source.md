# 6. Reading the git source

When the documentation runs out, the code answers. Git is written in C, with
good names and long comments. You do not need to understand all of it. You need
to find the function that answers your question.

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

```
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

```
21:07:34.330052 git.c:502               trace: built-in: git version
```

The trace names the file and the line. Try it with `git pull`: you will see it
call `git fetch` and then `git rebase` or `git merge`.

Other useful variables:

| Variable                  | What it shows                                      |
| ------------------------- | -------------------------------------------------- |
| `GIT_TRACE=1`             | commands and processes git starts                  |
| `GIT_TRACE_PACKET=1`      | what git says to the server during a fetch or push |
| `GIT_TRACE_PERFORMANCE=1` | how long each step takes                           |
| `GIT_TRACE_SETUP=1`       | how it found the repository and the working tree   |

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
same shape as the challenges in this course.

## Build git

The course does not need it, but it is how you test a hypothesis:

```sh
sudo apt install make gcc libssl-dev libcurl4-openssl-dev zlib1g-dev gettext
make -j"$(nproc)"
./git version
```

Add an `fprintf(stderr, ...)` to a function, build and run. That shows you the
path the code really takes.

## Challenge

- 08: answer four questions by reading the v2.53.0 source. The checker does not
  store the answers in plain text.
