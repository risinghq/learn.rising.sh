# Hints: rebase a branch

- You are on `noise`. `git rebase BRANCH` replays the current branch's commits
  on top of `BRANCH`.
- The commits get new hashes, because their parent changed.
- If something goes wrong, `git rebase --abort` while it runs, or
  `git reset --hard ORIG_HEAD` after it ends, puts `noise` back.
