# Read the objects

Answer three questions in `answers.txt`, one answer after each `=`. Use
`git cat-file -p` to read objects, not `git log` or `ls`.

1. What is the hash of the blob that holds `src/fit.py` in the last commit?
2. How many entries does the top tree of the last commit have?
3. What is the hash of the tree of the first commit?

A short hash is enough for 1 and 3.

Start with:

```sh
rising pull git/2.1
cd 2.1-read-objects
git cat-file -p HEAD
```

Run `rising test` to check your answers. If you are stuck, `rising hint` prints
hints.
