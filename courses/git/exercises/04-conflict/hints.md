# Hints: a conflict you have to understand

- Find the common ancestor with `git merge-base main codata-2018` and read the
  file at that commit with `git show BASE:constants.py`.
- Run `git config merge.conflictStyle zdiff3` and repeat the merge. The conflict
  now shows three versions: yours, the base and theirs.
- During the conflict, `git ls-files --stage` shows stages 1, 2 and 3 of
  `constants.py`. Read each one with `git show :1:constants.py`.
- If you get it wrong, `git merge --abort` puts everything back.
