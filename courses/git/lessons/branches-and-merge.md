# Branches and merge

In "Inside git" you saw that a branch is a file holding a hash. This lesson uses
that fact to explain switch and merge. The next lesson does the same for rebase.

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
The goal shows where you should end up.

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

```exercise
detached-head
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

Git opens your editor with a message already written. Save and leave to accept
it. The result is a commit with two `parent` lines. Look at it with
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

```exercise
fast-forward
merge-commit
```

## Conflicts

Guess first. You change line 2 of `fit.py` on `tuning`. A colleague makes
exactly the same change on `main`. You merge. What happens?

1. A conflict, because both branches changed the same line.
2. A clean merge with the change in it once.
3. A clean merge with the line in it twice.

<details data-answer="2">
<summary>Result</summary>

The second. Both sides agree on the new text, so git has nothing to ask you.

</details>

A merge does not compare the two branches with each other. It compares each one
with the merge base, line by line. A line only one side changed takes that
side's version. A line both sides changed to the same text takes that text. A
line both sides changed differently is a conflict, and only those lines need
you. Tap a line on either side below to edit it or undo the edit, and watch the
merged column.

```figure
three-way-merge
```

When a merge conflicts, git stops and names the files:

```text
Auto-merging fit.py
CONFLICT (content): Merge conflict in fit.py
Automatic merge failed; fix conflicts and then commit the result.
```

Nothing is broken. The merge waits for you, and `git status` lists what is left
under "Unmerged paths". Open the file. With `merge.conflictStyle=zdiff3`, git
shows you three versions:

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

```exercise
conflict
```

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

```exercise
worktree
```

## Where it goes wrong

- **Committed conflict markers.** `git add` accepts a file that still holds
  `<<<<<<<`. `git diff --check` and `git diff --staged --check` report the
  markers, and the commit is the moment to run them.
- **A clean merge is not a correct one.** Git merges text. If one side renames a
  function and the other adds a call to the old name in another file, the merge
  has no conflict and the code does not run. Run the tests after every merge.
