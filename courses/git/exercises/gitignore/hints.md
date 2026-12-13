# Hints: ignore generated files

- `.gitignore` holds one pattern per line. A name that ends in `/` matches a
  folder.
- A `.gitignore` does not affect files git already tracks. You have to remove
  those from the index yourself.
- `git rm` deletes the file from your disk as well. `git rm --cached` removes it
  only from the index. Add `-r` for a folder.
- `git status --ignored` lists the files git now ignores.
