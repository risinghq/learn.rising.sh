# Hints: put work aside and come back

- Git refuses to switch because `main` has another `fit.py`. Your changes need a
  place to wait that is not a commit on this branch.
- `git stash push` leaves untracked files where they are. One option takes them
  too, and `git status` afterwards should say the working tree is clean.
- One command applies the stash and removes it from the list. Another only
  applies it.
