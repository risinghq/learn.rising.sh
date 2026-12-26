# When work gets interrupted

You are halfway through a new background fit. The code does not even run. Then a
colleague writes: a constant on `main` is wrong, and the version for the paper
has the same mistake. You need `main` now, and you need this mess back
afterwards. This lesson covers three tools for that: put the work aside, open a
second folder, and carry one commit to another branch.

## Stash

If `main` has another version of a file you changed, git will not switch:

```text
error: Your local changes to the following files would be overwritten by checkout:
	fit.py
Please commit your changes or stash them before you switch branches.
Aborting
```

A stash saves your changes and gives you back a clean working tree:

```sh
git stash push -u -m "half done: background fit"
git switch main
# ... fix, commit ...
git switch -
git stash pop
```

`-u` includes untracked files. Without it, a new file stays where it is, follows
you to `main`, and a quick `git add .` puts it in the fix.

`git stash pop` applies the stash and then deletes it. If applying it causes a
conflict, git keeps it: `The stash entry is kept in case you need it again.`
Resolve the conflict, then remove the entry with `git stash drop`.
`git stash list` shows what you have put aside, newest first as `stash@{0}`.

A stash is a commit with two or three parents, stored in `refs/stash`. Check it
with `git cat-file -p stash@{0}`. It belongs to no branch and `git push` does
not send it, so for work you leave longer than a day, a branch with a commit
called "half done" is safer.

```exercise
stash-and-return
```

## A second working tree

Sometimes stashing is not enough: a simulation is still running in the folder
and reads its files. A linked working tree leaves the folder alone. It is a
second folder with its own checkout that shares this repository's history.

```sh
git worktree add -b hotfix ../hotfix main
cd ../hotfix                    # edit, commit and push here
cd - && git worktree remove ../hotfix
```

Git refuses to check out one branch in two working trees, so two folders can
never move the same branch. `.git` in the new folder is a file that points back
to the main repository.

The new folder has only what git tracks. Files that `.gitignore` leaves out,
such as `data/` or a Python environment, are not in it.

```exercise
worktree
```

## Carry one commit over

The constant is fixed on `main`. The branch `paper` holds the version you sent
to the journal, and it needs the same fix. Merging `main` would also bring three
weeks of untested changes. `git cherry-pick` copies a single commit:

```sh
git log --oneline main          # find the commit
git switch paper
git cherry-pick -x COMMIT
```

Git takes the change that commit made to its parent and applies it on top of
`paper`, as a new commit with a new hash. `-x` adds a line to the message that
says where it came from:

```text
Fix the units

(cherry picked from commit f6d3d217a3d6fcc7bea2e340ccf240f1d1d45181)
```

`main` has two commits here, a feature and then a fix. Bring only the fix to
`paper`.

```git playground
start: git branch paper; git commit; git commit; git switch paper
solution: git cherry-pick main
hint: The name main stands for its last commit, which is the fix.
```

A cherry-pick can conflict like a merge. Edit the file, `git add` it and run
`git cherry-pick --continue`, or go back with `git cherry-pick --abort`.

If you pick a commit whose change is already there, git stops and says
`The previous cherry-pick is now empty`. Nothing is wrong:
`git cherry-pick --skip` moves on.

```exercise
backport-a-fix
```
