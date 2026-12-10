# Hints: rescue with the reflog

- `git reflog` shows where `HEAD` pointed. `git reflog show main` shows the
  history of `main`.
- Deleting a branch also deletes its reflog. Which reflog still has a trace of
  `experiment`?
- `git fsck --lost-found` finds commits that no ref reaches.
- Neither `reset` nor `branch -D` deletes objects. Check with `git cat-file -t`.
