# Hints: a commit without git add or git commit

- After each step, look in `.git/objects` and run `git cat-file -p` on the hash
  you got.
- `git update-index --add --cacheinfo` takes a path with a slash. You do not
  need to build the `data` tree yourself: `git write-tree` builds it from the
  index.
- `git commit-tree` prints the hash of the new commit. Nothing points to it
  until you move `main` with `git update-ref`.
- `git ls-files --stage` shows what the index holds before you write the tree.
- Extra question: how many objects are there at the end, and why?
