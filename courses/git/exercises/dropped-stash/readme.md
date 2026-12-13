# Rescue a dropped stash

A colleague stashed two experiments with the background fit, then ran
`git stash clear` to tidy up. One of the stashes, `exponential tail background`,
was the fit the group chose. No branch and no reflog points to it any more.

Recover it:

- `main` gets one new commit on top of `Fit a linear background`;
- in that commit, `fit.py` holds the exponential tail background.

Start with `git stash list`, which is now empty.
