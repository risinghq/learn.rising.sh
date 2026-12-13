# Revert a merge

The group merged the branch `new-units`, which reports the Higgs mass in TeV.
The journal wants GeV. Since the merge, someone committed the event count per
channel, and everyone has already pulled `main`.

Undo the merge without rewriting history:

- `main` gets one new commit on top of `Add the event count per channel`;
- after it, `units.py` and `report.py` are back to GeV, and `README.md` and
  `channels.csv` stay.

Start with `git log --graph --oneline`.
