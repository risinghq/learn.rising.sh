# Hints: revert a merge

- A shared history is undone with a new commit that applies the opposite change.
  Removing commits would break every clone that already has them.
- A merge has two parents, so its change depends on which side you compare
  against. The first parent is the `main` you were on when you merged.
- `git revert` needs `-m` and a parent number to undo a merge. It reverts only
  the commit you name, so name the merge itself.
