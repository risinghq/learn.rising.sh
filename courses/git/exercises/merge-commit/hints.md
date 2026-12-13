# Hints: a merge commit

- `git merge BRANCH` merges `BRANCH` into the branch you are on.
- The branches changed different files, so git merges them without a conflict
  and opens an editor for the message. `--no-edit` keeps the default message.
- `git cat-file -p HEAD` shows the two `parent` lines.
