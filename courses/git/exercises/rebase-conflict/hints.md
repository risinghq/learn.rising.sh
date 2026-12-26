# Hints: resolve conflicts during a rebase

- A rebase replays one commit at a time. `git status` says which commit it is on
  and which come next.
- At each stop, the top part of the conflict is `main` with the commits replayed
  so far. The bottom part is the commit being replayed. The middle is that
  commit's parent.
- Make only the change this commit is about, and keep the comments. Then
  `git add settings.py` and `git rebase --continue`.
- If a stop makes no sense, `git rebase --abort` puts `tuning` back as it was,
  and you can start again.
