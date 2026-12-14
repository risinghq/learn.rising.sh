# Hints: a fix while you work

- `git worktree add -b hotfix ../hotfix main` makes a folder `../hotfix` with a
  new branch `hotfix` that starts at `main`.
- Work in that folder as in any repository: edit, `git add`, `git commit`.
- `git worktree list` shows every working tree and its branch.
- When you are done, `git worktree remove ../hotfix` deletes the folder. The
  branch stays.
