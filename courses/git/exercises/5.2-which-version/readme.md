# Which version made this result

`results/table.csv` was made months ago. Its first line names the commit that
made it. Answer three questions in `answers.txt`, one answer after each `=`:

1. What is the message of that commit?
2. Which is the first release tag that contains it?
3. How many commits after `v1.0` does it come?

Start with:

```sh
rising pull git/5.2
cd 5.2-which-version
head -1 results/table.csv
```

Run `rising test` to check your answers. If you are stuck, `rising hint` prints
hints.
