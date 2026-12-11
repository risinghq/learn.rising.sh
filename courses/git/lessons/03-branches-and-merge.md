# 3. Branches and merge

In module 2 you saw that a branch is a file holding a hash. This module uses
that fact to explain switch, merge, rebase and push.

## A branch is a pointer

```sh
git switch -c tuning
cat .git/refs/heads/tuning
git commit --allow-empty -m "Try it"
cat .git/refs/heads/tuning      # changed
cat .git/refs/heads/main        # did not change
```

`git commit` moves only the branch that `HEAD` points to. If a ref is missing
from `refs/heads/`, look in `.git/packed-refs`, where git gathers old refs.

## Detached HEAD

```sh
git switch --detach HEAD~2
cat .git/HEAD                   # a hash, not "ref: ..."
```

You can look around and make commits. Before you go back to a branch, create one
for whatever you want to keep: `git switch -c name`. If you forget, module 4
explains how to get it back.

## Fast-forward and a real merge

If `main` has not moved since you created your branch, `git merge tuning` only
moves the `main` pointer. That is a fast-forward, and it creates no commit.

If both branches moved, git finds the common ancestor and combines each side's
changes since then:

```sh
git merge-base main tuning
git log --oneline --graph main tuning
```

The result is a commit with two `parent` lines. Look at it with
`git cat-file -p HEAD`.

Two options force one case or the other. `git merge --ff-only` fails unless it
is a fast-forward, so you know no merge commit will appear. `git merge --no-ff`
creates the merge commit even when moving the pointer would do, and records in
the history that those commits arrived together.

`git merge-base` is in `builtin/merge-base.c:147`. The real search for common
ancestors lives in `commit-reach.c`. Look for `paint_down_to_common`: it paints
the commits reachable from each side and stops where the colours meet.

## Conflicts

A conflict happens when both sides change the same lines. With
`merge.conflictStyle=zdiff3`, git shows you three versions:

```
<<<<<<< HEAD
dt = 1e-3  # s, integrator step
||||||| base
dt = 1e-2
=======
dt = 5e-3
>>>>>>> adaptive-step
```

The middle section is the common ancestor. It tells you what each side changed,
not only how each side ended up. Resolve it like this:

1. Edit the file until it says the right thing. Delete the markers.
2. Run the code or the tests.
3. `git add file` and `git commit`.

If you get lost, `git merge --abort` returns to the state before the merge.

`rerere.enabled=true` makes git remember how you resolved a conflict. If the
same conflict comes back, for example when you repeat a rebase, git applies your
resolution.

## Rebase

`git rebase main` takes your commits that are not in `main` and applies them
again on top of the tip of `main`. Each new commit has a different parent, so it
has a different hash. The old ones stay in `.git/objects` until garbage
collection deletes them.

```
before:  A---B---C main          after:    A---B---C main
              \                                     \
               D---E tuning                          D'---E' tuning
```

Use rebase to tidy your branch before the pull request. With
`git rebase -i main` you can squash commits (`squash` or `fixup`), reword their
messages or reorder them.

The rule: do not rewrite commits that others already have. If the branch is
yours alone, rewrite it as much as you like.

## Push after a rebase

After a rebase, your local branch and the remote one have diverged. A plain
`git push` fails. Use:

```sh
git push --force-with-lease
```

`--force` overwrites the remote branch without looking. `--force-with-lease`
overwrites it only if it is still where you saw it at your last fetch. If a
colleague pushed something in the meantime, the push fails and you do not lose
their work.

One gap remains. Many editors run `git fetch` on their own in the background.
That fetch updates `origin/tuning` without you seeing the new commit, and the
lease passes. `push.useForceIfIncludes=true`, from module 0, adds
`--force-if-includes`: the push goes ahead only if the remote tip is reachable
from some entry in your branch's reflog, which means you integrated it at some
point. It is in `remote.c:2596`, `is_reachable_in_reflog`.

## Merge or rebase

Both work. This course uses `pull.rebase=true`: when you pull from the remote
branch, your local commits go on top and the history stays linear. To bring a
finished branch into `main`, the pull request decides. What matters is that the
team uses one convention.

## Exercises

- 3.1: bring `main` up to a branch with a fast-forward.
- 3.2: merge two branches that changed different files.
- 3.3: save a commit made on a detached `HEAD`.
- 3.4: rebase a branch onto `main`.

## Challenges

- 04: a conflict between two versions of physical constants.
- 05: clean up a branch full of "wip" commits and put it on top of `main`.
- 09: publish your work after a colleague pushed to the same branches.
