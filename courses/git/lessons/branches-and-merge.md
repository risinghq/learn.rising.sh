# Branches and merge

In "Inside git" you saw that a branch is a file holding a hash. This lesson uses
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

Try it below. Commit twice on `tuning`, then switch to `main` and commit once.
The goal on the right shows where you should end up.

```git playground
start: git commit
solution: git switch -c tuning; git commit; git commit; git switch main; git commit
hint: git switch -c tuning creates the branch and moves HEAD to it.
```

## Detached HEAD

```sh
git switch --detach HEAD~2
cat .git/HEAD                   # a hash, not "ref: ..."
```

You can look around and make commits. Before you go back to a branch, create one
for whatever you want to keep: `git switch -c name`. If you forget, "Undo and
rescue" explains how to get it back.

Detach HEAD two commits back, make a commit there, and keep it on a branch
called `experiment`.

```git playground
start: git commit; git commit; git commit
solution: git switch --detach main~2; git commit; git switch -c experiment
hint: main~2 names the commit two steps before main.
```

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

Here `tuning` is ahead of `main`, and `fix` branched off earlier. Bring `tuning`
into `main` with a fast-forward, then merge `fix` as a real merge.

```git playground
start: git switch -c fix; git commit; git switch main; git switch -c tuning; git commit; git commit; git switch main
solution: git merge tuning; git merge fix
hint: The first merge only moves main. The second one needs a commit with two parents.
```

`git merge-base` is in `builtin/merge-base.c:147`. The real search for common
ancestors lives in `commit-reach.c`. Look for `paint_down_to_common`: it paints
the commits reachable from each side and stops where the colours meet.

## Conflicts

A conflict happens when both sides change the same lines. With
`merge.conflictStyle=zdiff3`, git shows you three versions:

```text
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

```text
before:  A---B---C main          after:    A---B---C main
              \                                     \
               D---E tuning                          D'---E' tuning
```

Rebase `tuning` onto `main` and watch the copies appear. The faded commits are
the originals that no branch points to any more.

```git playground
start: git switch -c tuning; git commit; git commit; git switch main; git commit; git switch tuning
solution: git rebase main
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
lease passes. `push.useForceIfIncludes=true`, from the setup, adds
`--force-if-includes`: the push goes ahead only if the remote tip is reachable
from some entry in your branch's reflog, which means you integrated it at some
point. It is in `remote.c:2596`, `is_reachable_in_reflog`.

## A second working tree

You are halfway through a change when a colleague asks you to fix `main`. You
could stash your work, or commit it half done. A linked working tree needs
neither: it is a second folder with its own checkout that shares this
repository's history.

```sh
git worktree add -b hotfix ../hotfix main
cd ../hotfix                    # edit, commit and push here
cd - && git worktree remove ../hotfix
```

Git refuses to check out one branch in two working trees, so two folders can
never move the same branch. `.git` in the new folder is a file that points back
to the main repository.

## Merge or rebase

Both work. This course uses `pull.rebase=true`: when you pull from the remote
branch, your local commits go on top and the history stays linear. To bring a
finished branch into `main`, the pull request decides. What matters is that the
team uses one convention.

## Exercises

```exercise
fast-forward
merge-commit
detached-head
rebase-a-branch
```

## Going further

```exercise
conflict
clean-rebase
shared-remote
worktree
```
