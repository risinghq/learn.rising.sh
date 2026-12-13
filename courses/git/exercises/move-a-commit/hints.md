# Hints: move a commit to a new branch

- Give the commit a name before you move anything. A branch created where you
  are keeps it.
- Then move `main` back one commit. `git reset` moves the current branch, and
  `HEAD~1` names the commit before `HEAD`.
- `--hard` is safe here only because the work tree has no changes and the new
  branch holds the commit.
