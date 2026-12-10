# Write a commit message

The last commit fixes a bug, and its message is `wip`. In a year nobody will
know what it changed or why. Here is what happened:

- `normalise()` divided by the area under the spectrum.
- It computed the area with the fixed step `STEP = 0.05`.
- The new detector measures every 0.049 eV, so every normalised spectrum came
  out 2% too high.
- The fix takes the step from the data, as `x[1] - x[0]`.

Give the last commit a message that says this. Do not change what it commits.
The message needs:

- a subject line that says what the commit does, in 72 characters or fewer and
  with no full stop at the end;
- a blank line after the subject;
- a body that says why.

Start with:

```sh
rising pull git/1.4
cd 1.4-commit-message
git show
```

Run `rising test` to check your work. If you are stuck, `rising hint` prints
hints.
