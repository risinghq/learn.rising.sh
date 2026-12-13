# Large data in the history

Someone committed 3 MB of detector data (`data/raw.bin`) and a binary (`a.out`).
Deleting the files afterwards is not enough: they stay in the history and every
`git clone` downloads them.

Clean up `main`:

- No commit contains `data/raw.bin` or `a.out`.
- `analysis.py` and `conclusions.md` stay as they were at the tip.
- A `.gitignore` on `main` ignores `data/` and `a.out`.
