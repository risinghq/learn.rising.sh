# Hints: snapshots and renames

- A blob's hash depends only on its content, not on its name.
- `git ls-tree -r HEAD~1` lists every file of the first commit with its blob.
- Compare the blob of `notes.txt` in the first commit with the blob of
  `notes.md` in the second.
