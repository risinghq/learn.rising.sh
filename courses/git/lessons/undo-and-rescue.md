# Undo and rescue

Almost nothing gets lost in git. A commit stays in `.git/objects` even when no
branch points to it, and the reflog remembers where each branch has been. This
lesson teaches you to undo without fear and to rescue what you thought was gone.

## What do you want to undo

| Situation                                                | Command                     |
| -------------------------------------------------------- | --------------------------- |
| changes to a file you have not added                     | `git restore file`          |
| you added a file to the index by mistake                 | `git restore --staged file` |
| the last commit has a mistake and you have not pushed it | `git commit --amend`        |
| you want to move the branch back to an earlier commit    | `git reset`                 |
| a commit you already pushed introduced a bug             | `git revert COMMIT`         |
| keep half-done changes while you switch branches         | `git stash`                 |
| bring one commit over from another branch                | `git cherry-pick COMMIT`    |

## The reset modes

`git reset COMMIT` moves the current branch to `COMMIT`. The mode decides what
happens to the index and the working tree:

| Mode      | Branch | Index            | Working tree     |
| --------- | ------ | ---------------- | ---------------- |
| `--soft`  | moves  | unchanged        | unchanged        |
| `--mixed` | moves  | matches `COMMIT` | unchanged        |
| `--hard`  | moves  | matches `COMMIT` | matches `COMMIT` |

`--hard` is the only one that deletes uncommitted work. That work is in no
object, so the reflog cannot rescue it.

The table comes from the code. Open `builtin/reset.c`:

- Line 52: `enum reset_type { MIXED, SOFT, HARD, MERGE, KEEP, NONE };`
- Line 458: if you gave no mode, `reset_type = MIXED`. That is the default.
- Lines 479 to 481: the comment says `--soft` touches neither the index nor the
  working tree. Line 485, `if (reset_type != SOFT)`, skips the whole block that
  rewrites the index.
- Line 531: `reset_refs` moves the branch and saves the old position in
  `ORIG_HEAD`.

That is why `git reset --soft HEAD~3` followed by `git commit` squashes three
commits into one: the branch steps back and the index keeps the final result.

Squash the last two commits into one. The playground draws only the graph, so
every reset mode looks the same here: the branch moves.

```git playground
start: git commit; git commit; git commit
solution: git reset --soft HEAD~2; git commit
hint: Step the branch back two commits, then commit once.
```

## ORIG_HEAD

Before a reset, a merge or a rebase, git saves the old tip in `.git/ORIG_HEAD`.
If you do not like the result:

```sh
git reset --hard ORIG_HEAD
```

## The reflog

Every time `HEAD` or a branch moves, git writes a line under `.git/logs/`:

```sh
cat .git/logs/HEAD
git reflog
git log -g --oneline HEAD
```

`HEAD@{2}` means "where HEAD was two moves ago". `main@{1}` is the previous
position of `main`. Both work in any command that takes a commit.

The function that writes each line is `files_log_ref_write`, in
`refs/files-backend.c:1940`.

Two details matter in a rescue:

- `git branch -D` deletes the branch and its reflog too. What remains is the
  reflog of `HEAD`, which remembers every commit you had checked out.
- The reflog does not last forever. `git gc` deletes entries older than 90 days,
  or older than 30 if the commit is no longer reachable from any branch
  (`gc.reflogExpire` and `gc.reflogExpireUnreachable`).

## fsck

If the commit never passed through `HEAD`, for example a stash you dropped, the
reflog does not have it. `git fsck` walks every object and lists the ones
nothing points to:

```sh
git fsck --lost-found
```

Dangling commits land in `.git/lost-found/commit/`. Look at them with
`git show`.

## Revert instead of reset

`git reset` rewrites history. If the branch is already on GitHub and others use
it, create a new commit that undoes the old one:

```sh
git revert a1b2c3d
```

`main` is shared, and the commit before its tip was a mistake. Undo it without
rewriting history.

```git playground
start: git commit; git commit; git commit
solution: git revert main~1
```

The history stays complete: the mistake and its fix.

## Stash

```sh
git stash push -m "half done: background fit"
git switch main
# ... fix something else ...
git switch -
git stash pop
```

A stash is a commit with two or three parents, stored in `refs/stash`. Check it
with `git cat-file -p stash@{0}`.

## Bisect

A test that used to pass now fails, and there are 40 commits in between.
`git bisect` runs a binary search: with 40 commits you need about 6 tests.

```sh
git bisect start BAD GOOD
git bisect run python3 simulate.py
git bisect reset
```

`bisect run` reads the script's exit code: 0 is good, 125 means "this commit
cannot be tested", and any other value from 1 to 127 is bad. A value of 128 or
more stops the search. You can see this in `builtin/bisect.c`, near line 1261.
The choice of midpoint is in `bisect.c:281`, `do_find_bisection`. With merges in
the history, splitting a list in two is not enough: the function counts how many
commits each candidate reaches and picks the one closest to half.

## Exercises

```exercise
squash-with-reset
move-a-commit
revert
restore-a-file
```

## Going further

```exercise
reflog-rescue
bisect
```
