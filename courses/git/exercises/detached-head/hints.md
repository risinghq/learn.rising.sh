# Hints: a commit on a detached HEAD

- `git status` says `HEAD detached`. `git log --oneline -1` shows the commit.
- `git switch -c NAME` creates a branch at `HEAD` and switches to it.
  `git branch NAME` creates it without switching.
- If you already switched away, `git reflog` still lists the commit.
