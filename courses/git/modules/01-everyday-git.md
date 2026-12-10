# 1. Everyday git

This module covers the commands you use every day. The goal is that you can
predict what each one does before you run it.

## Three places

Git works with three copies of your files:

| Place                | What it is                     | Where it lives |
| -------------------- | ------------------------------ | -------------- |
| working tree         | the files you edit             | your directory |
| index (staging area) | what goes into the next commit | `.git/index`   |
| repository           | every commit                   | `.git/objects` |

Most commands copy something from one place to another:

| Command                     | From              | To                     |
| --------------------------- | ----------------- | ---------------------- |
| `git add file`              | working tree      | index                  |
| `git commit`                | index             | repository             |
| `git restore file`          | index             | working tree           |
| `git restore --staged file` | repository (HEAD) | index                  |
| `git switch branch`         | repository        | index and working tree |

`git status` compares all three. `git diff` compares the working tree with the
index. `git diff --staged` compares the index with the last commit.

## A work session

```sh
git switch -c gaussian-fit          # a new branch for the change
# ... edit fit.py ...
git status
git diff
git add -p fit.py                   # pick which parts go in
git diff --staged                   # review what you are about to save
git commit -m "Fit the peak with a Gaussian"
git log --oneline --graph --all
git push
```

`git add -p` asks about each block of changes. That way a commit holds one idea,
even when you touched three things in the same file.

## Commit messages

The first line says what the commit does, in the imperative and under 72
characters. When it helps, leave a blank line and explain why.

```
Fix the spectrum normalisation

The area used the step of the old grid. With the new grid the
spectrum came out 2% too high.
```

A year from now, `git log` and `git blame` are your lab notebook. "changes" and
"wip" tell nobody anything.

## Working with others

```sh
git fetch                 # bring new commits, leave your files alone
git pull                  # fetch, then rebase (because of pull.rebase=true)
git push                  # upload your branch
```

On GitHub the flow is: branch, commits, push, pull request, review, merge. The
`main` branch always works.

## What stays out of the repository

Write a `.gitignore` on the first day:

```
__pycache__/
*.pyc
.ipynb_checkpoints/
a.out
*.o
data/
results/
```

Anything the code generates stays out. So does large data. Module 5 explains
where it goes.

## Exercises

Each exercise is one short task that `rising test` checks. `rising next git`
creates the first one you have not solved.

- 1.1: commit one staged change, unstage another and discard a third.
- 1.2: commit one of two changes in a file with `git add -p`.
- 1.3: answer three questions from `git log`.
- 1.4: replace a `wip` message with one that says what and why.
- 1.5: ignore generated files and remove them from the repository.

Then push a repository of your own to GitHub as private, and open a pull request
from a branch.

## Challenges

- 10: split an afternoon of uncommitted work into two commits with `git add -p`.
