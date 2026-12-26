# Teaching the course

This guide is for whoever runs the course. Participants read the lessons and run
`rising`. They do not need this file.

## Before the course

- Ask participants to finish the [setup lesson](lessons/setup.md) at home. The
  first session starts with everyone running `rising list git`.
- Solve every exercise yourself on the machine you will project from. Each
  exercise's `.meta/solution` holds a working answer, and `rising test` is the
  checker.
- Open the deck for each lesson at <https://talks.rising.sh/git-bootcamp/>.
  Press P to open the presenter window, which shows the speaker notes, the next
  slide and a timer. Put the other window on the projector. The
  [keys](https://github.com/risinghq/talks.rising.sh/blob/master/docs/presenting.md)
  work in both windows.
- The remotes and interruptions lessons have no deck. Show them in a terminal. A
  bare repository in a folder stands in for GitHub, so the room needs no
  network.
- Clone git v2.53.0 for the reading-git-source lesson and its exercise:
  `git clone --depth 1 --branch v2.53.0 https://github.com/git/git ~/git-source`.

## Timetable

Two sessions of 4 hours. Each theory block ends with its exercises, then a
harder one. The Material column names a lesson or an exercise by its slug. The
last slide of each deck lists them. Participants start with
`rising pull git/three-places` and move on with `rising next git`. Exercises not
done in class become homework.

### Session 1

| Time | Block                                                                                                      | Material                                       |
| ---- | ---------------------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| 0:00 | Check the setup; everyone runs `rising list git`                                                           | setup                                          |
| 0:15 | Three places, add -p, messages, pull requests                                                              | everyday-git                                   |
| 0:45 | Exercises                                                                                                  | three-places to gitignore                      |
| 1:10 | Open `.git`: blob, tree, commit, refs, with live Python                                                    | inside-git                                     |
| 1:55 | Break                                                                                                      |                                                |
| 2:05 | Exercises                                                                                                  | read-objects to branch-by-hand                 |
| 2:20 | Harder one: commit-by-hand in pairs                                                                        | commit-by-hand                                 |
| 2:50 | Branches as files, merge, conflicts with zdiff3, what a fetch moves                                        | branches-and-merge, remotes, rebase            |
| 3:25 | Exercises                                                                                                  | fast-forward, merge-commit and rebase-a-branch |
| 3:50 | Wrap-up; homework: split-commits, object-in-python, conflict, first-remote, clean-rebase and shared-remote |                                                |

### Session 2

| Time | Block                                                                                                    | Material                            |
| ---- | -------------------------------------------------------------------------------------------------------- | ----------------------------------- |
| 0:00 | Review conflict, clean-rebase and shared-remote; rebase and force-with-lease                             | rebase                              |
| 0:30 | reset read in `builtin/reset.c`, reflog, fsck, bisect                                                    | undo-and-rescue, bisect             |
| 1:10 | Exercises                                                                                                | squash-with-reset to restore-a-file |
| 1:30 | Harder one: reflog-rescue                                                                                | reflog-rescue                       |
| 1:55 | Break                                                                                                    |                                     |
| 2:05 | Large data, notebooks, tags for papers                                                                   | git-in-a-research-group             |
| 2:35 | Exercises                                                                                                | tag-a-release and which-version     |
| 2:45 | Harder one: large-data                                                                                   | large-data                          |
| 3:10 | From a command to its C function, GIT_TRACE, git grep                                                    | reading-git-source                  |
| 3:35 | Harder one: read-the-source, trace-a-pull                                                                | read-the-source and trace-a-pull    |
| 3:55 | Wrap-up; homework: bisect, rebase-conflict, sync-a-fork, and the interruptions lesson with its exercises | interruptions                       |

## In the room

- Project a large terminal and type the commands live. The lessons are the
  reference that participants keep.
- In inside-git, open an object with Python before you explain the format. The
  question "what is in this file?" pulls people in more than the answer.
- During an exercise, answer with a question. "Which reflog still holds that
  commit?" teaches more than dictating the command.
- Send a stuck participant to `rising hint` before you step in. The hints point
  at the tool, not at the answer.
- `rising test` prints one line per condition. Ask the participant to read the
  failing line aloud before you look at their screen.

## The harder exercises

Each section lists the mistakes participants make most often and a question that
moves them forward without giving the answer away.

### commit-by-hand

Usual mistakes:

- `git hash-object` without `-w`. The hash is right but the object is not in
  `.git/objects`.
- Building the `data` tree by hand. `git write-tree` builds subtrees from paths
  with a slash in the index.
- Stopping after `git commit-tree`. The commit exists, but `main` does not point
  to it.

Ask: "Run `git cat-file -t` on that hash. What did you just make, and what
points to it?"

### object-in-python

Usual mistakes:

- Hashing the content without the `blob SIZE\0` header.
- Writing the size as bytes of an integer. It is decimal text.
- Hashing the compressed bytes. The hash is of the uncompressed bytes.

Ask: "Decompress an object that git wrote. Do your bytes start the same way?"

### reflog-rescue

Usual mistakes:

- Looking for `experiment` in its own reflog, which `branch -D` deleted.
- Resetting `main` to the wrong reflog entry after moving `HEAD` a few more
  times while searching.

Ask: "While you were on `experiment`, which ref moved every time you committed?
Where is that recorded?"

### conflict

Usual mistakes:

- Taking one side whole with `--ours` or `--theirs`. The checker wants both
  intentions.
- Losing the constant `G`, which only one side added.
- Committing with conflict markers still in the file.

Ask: "What did the base have, and what did each side change from it?"

### clean-rebase

Usual mistakes:

- Rebasing `main` onto `rk4` and so moving `main`.
- `git reset --hard main` where `--soft` was meant. The work of `rk4` leaves the
  working tree. The reflog still has it.
- Keeping a squash message that lists the old `wip` lines.

Ask: "Which of the three places does `reset --soft` change, and which does it
leave alone?"

### bisect

Usual mistakes:

- Swapping `good` and `bad`.
- Writing down the last commit bisect tested, not the one it names as the first
  bad commit.
- Leaving the bisect running. The checker refuses until `git bisect reset`.

Ask: "How many steps did it take? How does that compare with log2(40)?"

### large-data

Usual mistakes:

- Deleting the files in a new commit. They stay in every older commit.
- Forgetting `refs/original/` after `filter-branch`. It still reaches the old
  commits.
- Rewriting the history but not committing the `.gitignore`.

Ask: "After you deleted the file, why does `git count-objects -vH` show the same
size?"

### read-the-source

Usual mistakes:

- Answering from memory or a blog post instead of the v2.53.0 source.
- Stopping at the declaration of a variable instead of the line that gives it
  its value.
- Writing a number where the question asks for the name of a constant.

Ask: "Show me the line where that value is set."

### trace-a-pull

Usual mistakes:

- Answering `unpack-objects` for the second question. That is the rule from
  memory; this pull receives 132 objects, so the trace shows `index-pack`.
- Naming `fetch` as the command that joins the work. Fetch only downloads;
  `merge FETCH_HEAD` joins it.
- Reading `git maintenance` as part of the pull. It runs after each step and
  does nothing until the repository needs a repack.
- Searching the trace text `trace: built-in` with `git grep` and stopping at the
  line. The question asks for the function that holds it.

Ask: "Which `run_command` line comes after the download, and what did it get as
`--pack_header`?"

### shared-remote

Usual mistakes:

- Trusting `git status`, which says "ahead 1" until a fetch shows Grace's
  commits.
- `git pull` without `--rebase` when `pull.rebase` is not set. The merge commit
  fails the check.
- Rebasing `fit` onto `main` before taking Grace's commit, then pushing with
  `--force`. Her commit is gone from the server.

Ask: "Which commits does the server have that your clone has not seen yet?"

### sync-a-fork

Usual mistakes:

- Creating `add-me` before `main` is up to date. The branch then starts from the
  fork's old `main`.
- Updating `main` in the clone and forgetting the fork, which only changes when
  they push to it.
- Pushing to `upstream`. Here it works, because the original is a folder. On
  GitHub it would be refused.

Ask: "There are three copies of `main`. Which of them have you moved?"

### rebase-conflict

Usual mistakes:

- Putting the final values in at the first stop. The first commit then also
  doubles the steps, and the second has nothing left to do.
- Reading `HEAD` as their own version and keeping it, which drops the commit.
- Running `git commit --amend` at a stop. It changes the commit before the one
  that conflicts.

Ask: "Which commit is being replayed now, and what did it change?"

### stash-and-return

Usual mistakes:

- `git stash` without `-u`. `tail.py` follows them to `main`, and `git add .`
  commits it with the fix.
- `git stash apply` instead of `pop`, which leaves the entry in the list.

Ask: "After the stash, what does `git status` still show?"

### split-commits

Usual mistakes:

- `git add .` or `git commit -a`, which take the print and `notes.txt`.
- Answering `y` to the first hunk without splitting it, which stages the print
  with the fix.
- Committing `period()` first. The order of the two commits is part of the task.

Ask: "Before you commit, what does `git diff --staged` show?"
