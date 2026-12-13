# Project: rescue a lab's repository

A lab's repository has had a bad week. Someone cleared the stash list, someone
ran `git reset --hard` over staged work, and a merge that everyone has pulled
turned out to be wrong. Each exercise in this project is one of those accidents.
You fix each one with what "Undo and rescue" taught, plus three details this
lesson adds.

## Unreachable and dangling

`git fsck` prints two kinds of lost object, and they are not the same thing:

```sh
git fsck --unreachable
git fsck
```

- **Unreachable**: no branch, tag, reflog or index entry leads to the object.
- **Dangling**: unreachable, and no other object points to it either.

Every dangling object is unreachable, but the reverse does not hold. In the
first exercise, `--unreachable` lists three commits and plain `git fsck` lists
two dangling ones. The third commit is still lost, but a dangling commit points
to it. Start a rescue from the dangling objects: they are the tips, and the rest
hangs from them.

## What a stash is made of

`git stash` writes two commits, or three with `--include-untracked`:

| Commit       | Parents                      | Holds                     |
| ------------ | ---------------------------- | ------------------------- |
| `index on …` | the commit you were on       | the index                 |
| `On main: …` | that commit and `index on …` | the working tree          |
| `untracked…` | none                         | untracked files, if asked |

`refs/stash` points to the `On main:` commit, and its reflog keeps older
stashes. `git stash clear` deletes the ref and that reflog, so the `On main:`
commits become dangling, and the `index on` commits hang from them. Read the
subject of each dangling commit and you find the stash you want:

```sh
git log -1 --format=%s HASH
git stash apply HASH
```

`git stash apply` takes any stash commit, not only `stash@{0}`.

## A staged file that never became a commit

`git add` writes the file's content as a blob right away. A blob has no name:
the name lives in the tree that a commit would have written. After
`git reset --hard`, the blob is still in `.git/objects`, dangling and nameless.

```sh
git fsck --lost-found
ls .git/lost-found/other
```

`--lost-found` copies each dangling blob to `.git/lost-found/other/` under its
hash, and each dangling commit to `.git/lost-found/commit/`. If you staged a
file twice, both versions are there, so read the contents to tell them apart.
`grep` across the folder is quicker than opening each file.

## Revert a merge

A merge commit has two parents, so "the change this commit made" depends on
which parent you compare it with. `git revert` refuses to guess:

```sh
git revert -m 1 MERGE
```

`-m 1` says that parent 1, the branch you were on when you merged, is the
mainline. Git takes the difference between parent 1 and the merge and applies it
backwards. That removes everything the merged branch brought and keeps
everything `main` did. `-m 2` would do the opposite and undo `main`'s side.

The revert has a catch. Git records that the branch's commits are merged, and
the revert does not change that. Merge the branch again after more work, and git
brings only the new commits; the old ones stay reverted. To bring the whole
branch back, revert the revert first:

```sh
git revert REVERT
git merge new-units
```

## Exercises

```exercise
dropped-stash
lost-staged-file
revert-a-merge
```
