# Read the log

The repository has eight commits. Answer three questions about its history in
`answers.txt`, one answer after each `=`:

1. What is the hash of the last commit that changed `spectrum.py`? The short
   hash is enough.
2. Which file did the commit `Tidy up the plot labels` change?
3. How many commits changed `fit.py`?

Everyone gets the same repository, so everyone gets the same answers.

Start with:

```sh
rising pull git/1.3
cd 1.3-read-the-log
git log --oneline
```

Run `rising test` to check your answers. If you are stuck, `rising hint` prints
hints.
