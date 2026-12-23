# Git intro

Length: 48 seconds. The terminal shows real output.

## 1. The loss (16 s)

Voice: You have three commits. An afternoon of work. Then you run one command,
and go back too far. Two commits are gone from the log, and the file is back to
its first line. Most people start typing it all again. You don't have to.

Screen: `git log --oneline`, `git reset --keep HEAD~2`, `git log --oneline`,
`cat notes.txt`.

## 2. The rescue (13 s)

Voice: Git keeps a list of where you've been. It's called the reflog. And here
is the commit you lost. Tell Git to go back there. Three commits. And every line
is back.

Screen: `git reflog` with the lost commit marked, `git reset --keep 'HEAD@{1}'`,
`git log --oneline`, `cat notes.txt`.

## 3. The course (9 s)

Voice: In this course, you break real repositories and repair them, on your own
computer. Run one command, and it checks your work.

Screen: the "Undo and rescue" lesson beside `rising test` on `reflog-rescue`,
first failing, then passing.

## 4. Start (8 s)

Voice: Learn Git by fixing it. It's free, at learn.rising.sh/git.

Screen: the course cover and the address.
