# Everyday git

This lesson covers the commands you use every day. The goal is that you can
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

One file can appear twice. Here `fit.py` was added and then edited again:

```text
On branch gaussian-fit
Changes to be committed:
  (use "git restore --staged <file>..." to unstage)
	modified:   fit.py

Changes not staged for commit:
  (use "git add <file>..." to update what will be committed)
  (use "git restore <file>..." to discard changes in working directory)
	modified:   fit.py

Untracked files:
  (use "git add <file>..." to include in what will be committed)
	notes.txt
```

A commit now would save the version you added, without the later edit.
`notes.txt` is new, and it stays out until you add it.

Before you run anything, guess. With `fit.py` in that state, you run
`git restore fit.py`. What does the file hold now?

1. The version from the last commit.
2. The version you added.
3. The later edit, unchanged.

<details data-answer="2">
<summary>Result</summary>

The second. `git restore` copies from the index, and the index holds what you
added. The later edit is gone for good, because git never stored it.

</details>

Run the commands below and watch which version of `fit.py` each place holds.
Each `git add` also writes a blob into `.git/objects`. That is why a version you
staged once can still be found, and a version you never added cannot.

```figure
three-places
```

```exercise
three-places
```

## What `git status` costs

The index holds more than the staged content. For every file it keeps the size
and the modification time it saw the last time it read the file. `git status`
compares those with the file system and reads only the files whose metadata
changed.

On a copy of git's own source (4,691 files, 46.6 MB) the numbers were these:

| Situation                                    | `git status`     |
| -------------------------------------------- | ---------------- |
| nothing touched                              | 3 ms             |
| every file touched, content unchanged        | 0.27 s           |
| run again                                    | 3 ms             |
| every file touched, `git status --porcelain` | 0.29 s, each run |

After `touch` changes every timestamp, git has to hash all 46.6 MB to learn that
nothing changed. It then writes the new timestamps back into the index, so the
next run is 90 times faster. `--porcelain` does not write the index, so a script
that only calls `git status --porcelain` pays the full cost every time. Run a
plain `git status` or `git update-index --refresh` once after anything that
rewrites timestamps: a copy, an unpacked archive, a sync tool.

## Where work gets lost

- **`git restore file` and `git reset --hard`** overwrite the working tree.
  Changes you never added are not in `.git/objects`, so nothing can bring them
  back. A version you staged once survives as a dangling blob ("Rescue a
  project" shows how to find it).
- **`git commit -a`** stages changes to files git already tracks. A new file
  stays out of the commit until you `git add` it.
- **`git add .`** stages everything the `.gitignore` does not exclude: a `.env`
  with a token, a 2 GB result file. Read `git status` before the commit, and
  `git diff --staged` before the push.
- **`.gitignore` does not untrack a file.** A file that is already committed
  stays tracked. `git rm --cached file` removes it from the index and keeps it
  on disk. A secret you pushed stays in the history, so revoke it.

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

If `main` got a commit of its own in the meantime, the log looks like this:

```text
* 0a5471d Fit the peak with a Gaussian
| * 272320c Fix the units
|/
* 763ac5c Add the fit
```

Each `*` is a commit, with the newest at the top. The two lines meet at the
commit both branches started from. In your terminal, git also writes the branch
names next to the commits they point to.

```exercise
commit-part-of-a-file
read-the-log
```

## Commit messages

The first line says what the commit does, in the imperative and under 72
characters. When it helps, leave a blank line and explain why.

```text
Fix the spectrum normalisation

The area used the step of the old grid. With the new grid the
spectrum came out 2% too high.
```

A year from now, `git log` and `git blame` are your lab notebook. "changes" and
"wip" tell nobody anything.

```exercise
commit-message
split-commits
```

## Working with others

```sh
git fetch                 # bring new commits, leave your files alone
git pull                  # fetch, then rebase (because of pull.rebase=true)
git push                  # upload your branch
```

On GitHub the flow is: branch, commits, push, pull request, review, merge. The
`main` branch always works. Try it once: push a repository of your own to GitHub
as private, and open a pull request from a branch.

## What stays out of the repository

Write a `.gitignore` on the first day:

```text
__pycache__/
*.pyc
.ipynb_checkpoints/
a.out
*.o
data/
results/
```

Anything the code generates stays out. So does large data. "Git in a research
group" explains where it goes.

```exercise
gitignore
```
