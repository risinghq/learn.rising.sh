# Put work aside and come back

You are on the branch `background`, halfway through a change. `fit.py` is edited
and `tail.py` is new. Neither is ready to commit. Then you hear that `main` has
a wrong constant: in `units.py`, `KEV` must be `1.602e-16`, not `1.602e-19`.

- Fix the constant on `main`, in one commit that changes only `units.py`.
- Return to `background` with your work as it was: `fit.py` edited, `tail.py`
  untracked, and no new commit.
- Leave nothing in the stash list.

Start with `git status`, then try `git switch main` and read what git says.
