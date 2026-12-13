# Rescue a file that was only staged

A colleague built `results.csv` in two passes: first six months of 2025, then
all twelve. They ran `git add` after each pass, never committed, and then typed
`git reset --hard`. The file is gone from the working tree, and no commit ever
held it.

`git add` already wrote the file into `.git/objects`. Recover it:

- `main` gets one new commit on top of `Read the monthly results`;
- that commit adds `results.csv` with all twelve months;
- the draft `notes.txt` they staged as well stays out.
