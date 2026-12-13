# Rebase a branch

`noise` started before `main` got its readme. Rebase `noise` onto `main` so its
two commits come after `Add the readme`. Afterwards:

- `noise` holds its two commits, with the same messages, on top of `main`;
- `noise` has no merge commit, and `main` has not moved.

Start with `git log --oneline --graph --all`.
