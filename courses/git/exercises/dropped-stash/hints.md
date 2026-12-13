# Hints: rescue a dropped stash

- A stash is a commit. Clearing the stash list removes the reference, not the
  commit, and `git fsck` lists the commits nothing points to.
- `git fsck` prints several unreachable commits. A stash's subject starts with
  `On main:`; read each subject with `git log -1`.
- `git stash apply` accepts any stash commit by its hash, not only `stash@{0}`.
  It changes your files and makes no commit.
