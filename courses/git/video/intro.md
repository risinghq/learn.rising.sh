# Git intro

Length: 59 seconds. The terminal output, the GitHub page and the ChatGPT answers
are real.

## 1. The folders (16 s)

Voice: A lot of research code already has version control. There's a folder
called analysis, another one called analysis final, and a third called analysis
final two, which is somehow older than analysis final. And it works, as long as
nobody else has to understand it.

Screen: the folder list grows, and the date of `analysis_final_2` turns red. A
message asks which one made Figure 2.

## 2. Where Git comes from (12 s)

Voice: Git wasn't made for research. It was made for the people who write Linux,
so they could all work on the same code. But if you write code for your
research, you have a small version of the same problem, so it's worth borrowing.

Screen: Git's first commit on GitHub, with its message marked, and its author.
Many branches on one line, then the same line with two people.

## 3. The confusing part (17 s)

Voice: The everyday commands are quick to learn. The confusing part comes later,
when Git prints something you've never seen, so you paste it into ChatGPT, and
it gives you a command to run. Often that works. But some of those commands
throw work away, so it helps if at least one of you knows what's going on.

Screen: `git pull` on divergent branches. ChatGPT answers `git pull --rebase`,
then `git reset --hard` with its warning. Two commits leave `main`, and
`git reflog` still lists them.

## 4. The course (14 s)

Voice: That's what this course is for. We give you repositories that are already
in trouble, you repair them on your own computer, and a test tells you when
they're fixed. It takes about six hours, and you can do it one lesson at a time.

Screen: four exercises, then `rising test` passing on `reflog-rescue`. The
course cover and the address.

## Credits

Photo of Linus Torvalds: Beraldo Leal, CC BY 2.0, from Wikimedia Commons. Icons:
Tabler Icons, MIT.
