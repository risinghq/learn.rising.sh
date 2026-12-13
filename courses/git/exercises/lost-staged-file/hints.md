# Hints: rescue a file that was only staged

- `git add` stores the file as a blob. After the reset, no tree points to that
  blob, so `git fsck` calls it dangling.
- `git fsck --lost-found` also copies each dangling blob into
  `.git/lost-found/other/`. A blob has content but no file name.
- There are several dangling blobs. Look at each one and keep the table that
  ends in December.
