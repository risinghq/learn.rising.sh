# Git intro

Length: 59 seconds. The commit message and the terminal output are real. The
chat is drawn, and its commands are ones ChatGPT really gave.

The numbers name the scenes, and the letters name the moments inside one.

## 1. The folders (0:00)

Voice: A lot of research code already has version control. There's a folder
called analysis, another one called analysis final, and a third called analysis
final two, which is somehow older than analysis final. And it works, as long as
nobody else has to understand it.

- 1a: a paper's folder opens. A pointer comes in from the edge of the picture
  and looks over `data` and `analysis`.
- 1b: it drags out two copies, `analysis_final` and `analysis_final_2`.
- 1c: it points at the date of `analysis_final_2`, which turns red.
- 1d: a message asks which one made Figure 2.

## 2. Where Git comes from (0:16)

Voice: Git wasn't made for research. It was made for the people who write Linux,
so they could all work on the same code.

- 2a: the message of Git's first commit, with its author.
- 2b: many branches grow on one line.

## 3. The small version (0:23)

Voice: But if you write code for your research, you have a small version of the
same problem, so it's worth borrowing. The everyday commands are quick to learn.

- 3a: the same line shrinks, and one of its branches stays as yours.
- 3b: your co-author's branch.
- 3c: the drawing makes room for `git add`, `git commit` and `git push`.

## 4. The confusing part (0:31)

Voice: The confusing part comes later, when Git prints something you've never
seen, so you paste it into ChatGPT, and it gives you a command to run. Often
that works.

- 4a: `git pull` on divergent branches, and its message selected.
- 4b: the terminal slides away to the left, and the message is pasted into the
  chat that takes its place.
- 4c: the answer, `git pull --rebase`.
- 4d: the same terminal slides back. The answer is typed there, and works.

## 5. The risky command (0:40)

Voice: But some of those commands throw work away, so it helps if at least one
of you knows what's going on.

- 5a: the chat suggests `git reset --hard`, and your commits land on a line.
- 5b: two commits leave `main`.
- 5c: `git reflog` still lists them.

## 6. The course (0:45)

Voice: That's what this course is for. We give you repositories that are already
in trouble, you repair them on your own computer, and a test tells you when
they're fixed.

- 6a: four exercises.
- 6b: `rising test` passes on `reflog-rescue`.

## 7. The end card (0:54)

Voice: It takes about six hours, and you can do it one lesson at a time.

The course cover and the address.

## Credits

Icons: Tabler Icons, MIT.
