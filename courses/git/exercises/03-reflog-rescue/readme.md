# Rescue with the reflog

Someone made two mistakes in this repository:

1. They deleted the branch `experiment` with `git branch -D`. Its last commit
   had the final fit in `result.txt`.
2. They ran `git reset --hard HEAD~1` on `main` and lost the commit
   `Fine calibration`.

Recover both:

- `main` must end at `Fine calibration` again.
- A new branch, `rescue`, must point to the last commit of `experiment`.

Start with:

```sh
rising pull git/03
cd 03-reflog-rescue
```

Run `rising test` to check your work. If you are stuck, `rising hint` prints
hints.
