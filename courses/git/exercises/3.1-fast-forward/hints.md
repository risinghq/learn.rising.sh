# Hints: fast-forward

- `git merge units` from `main` moves `main` forward when `main` is an ancestor
  of `units`. git prints `Fast-forward`.
- `git merge --ff-only units` refuses to make a merge commit.
- `git log --oneline --graph --all` shows where each branch points.
