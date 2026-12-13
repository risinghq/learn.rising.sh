# Hints: fast-forward

- `git log --oneline --graph --all` shows where each branch points. Is `main` an
  ancestor of `units`?
- When it is, a merge from `main` only moves `main` forward, and git prints
  `Fast-forward`.
- `git merge` has an option that refuses to make a merge commit. Use it to be
  sure.
