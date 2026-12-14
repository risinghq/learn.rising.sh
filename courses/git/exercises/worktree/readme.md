# A fix while you work

You are halfway through a change on `feature`: `model.py` has edits you are not
ready to commit. A colleague reports that `constants.py` on `main` has the wrong
value of `G`. It should be `9.81`.

Fix it without stashing and without committing your half-done work. Add a linked
working tree for a new branch `hotfix`, which starts at `main`, and commit the
fix there. Afterwards:

- a second working tree has `hotfix` checked out, with one commit on top of
  `main` that sets `G = 9.81`;
- this folder is still on `feature`, with its `model.py` change uncommitted;
- the stash is empty.

Start with `git worktree add -h`.
