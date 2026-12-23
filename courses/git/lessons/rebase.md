# Rebase

A merge joins two branches with a new commit. A rebase moves your commits on top
of the other branch instead, as if you had started from there. This lesson shows
what happens to the old commits, how to push afterwards, and when to merge
instead.

## Commits are copied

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
messages or reorder them. Your editor opens with one line per commit, oldest
first. Change the word at the start of a line, then save and leave. Delete every
line to cancel.

The rule: do not rewrite commits that others already have. If the branch is
yours alone, rewrite it as much as you like.

```exercise
rebase-a-branch
clean-rebase
```

## Push after a rebase

Guess first. You pushed `gaussian-fit` yesterday. Today you rebase it onto a
newer `main` and run `git push`. What happens?

1. The push works, because the changes in your commits are the same.
2. The push works and the branch on the server holds both versions.
3. The server refuses the push.

<details data-answer="3">
<summary>Result</summary>

The third. The copies have new hashes, so the commits on the server are not in
your branch any more. A plain push never throws commits away.

</details>

After a rebase, your local branch and the remote one have diverged. This is what
a plain `git push` prints:

```text
 ! [rejected]        gaussian-fit -> gaussian-fit (non-fast-forward)
error: failed to push some refs to '../server.git'
hint: Updates were rejected because the tip of your current branch is behind
hint: its remote counterpart. If you want to integrate the remote changes,
hint: use 'git pull' before pushing again.
```

Here the hint is wrong for you. `git pull` would put your branch back on top of
the old commits and undo the rebase. Use:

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

```exercise
shared-remote
```

## Merge or rebase

Both work. This course uses `pull.rebase=true`: when you pull from the remote
branch, your local commits go on top and the history stays linear. To bring a
finished branch into `main`, the pull request decides. What matters is that the
team uses one convention.

The two differ in how often they stop. A merge resolves the final state of both
sides once. A rebase replays your commits one at a time, so every commit that
touches a conflicted line can stop again. In a test with five branch commits
that each edited line 1 of a file `main` had also changed, `git merge` stopped
once. `git rebase` stopped once when the resolution kept the branch's version,
and five times when it combined both sides, because each later commit then
conflicted with the combined line. When a long branch conflicts, squash it first
(`git rebase -i` onto its own merge base) or merge instead. `rerere` only helps
when the same conflict comes back with the same text.

## Where it goes wrong

- **Rebase drops merge commits.** A plain `git rebase` flattens a branch that
  contains merges and replays only the ordinary commits. Use
  `git rebase --rebase-merges` to keep them.
- **Rebasing shared commits.** Anyone who built on the old commits now has
  copies with other hashes. Their next pull brings both versions back.
