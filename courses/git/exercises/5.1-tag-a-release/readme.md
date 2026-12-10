# Tag a release

The figures in the submitted paper came from the commit
`Figures for the submitted paper`. Since then, the referee changes started. Mark
that commit with an annotated tag `paper-2026`. Afterwards:

- `paper-2026` is an annotated tag with a message;
- it points at `Figures for the submitted paper`, not at the last commit.

Start with:

```sh
rising pull git/5.1
cd 5.1-tag-a-release
git log --oneline
```

Run `rising test` to check your work. If you are stuck, `rising hint` prints
hints.
