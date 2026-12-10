# Hints: move a commit to a new branch

- First create the branch where you are: `git branch drift`. The commit now has
  a name that keeps it.
- Then move `main` back one commit with `git reset --hard HEAD~1`. It is safe
  here: the work tree has no changes, and `drift` holds the commit.
