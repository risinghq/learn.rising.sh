# Snapshots and renames

`constants.py` and `backup/constants.py` hold the same text. The second commit
only renames `notes.txt` to `notes.md`. Answer three questions in `answers.txt`,
one answer after each `=`:

1. What is the hash of the blob that holds `backup/constants.py`? A short hash
   is enough.
2. How many different blobs does the first commit hold?
3. Did the rename create a new blob? Answer `yes` or `no`.

Start with:

```sh
rising pull git/2.2
cd 2.2-snapshots-and-renames
```

Run `rising test` to check your answers. If you are stuck, `rising hint` prints
hints.
