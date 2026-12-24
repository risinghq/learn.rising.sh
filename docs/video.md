# Video

A video shows what text cannot: why a course exists and what its exercises feel
like. It never holds the only copy of an instruction. A flag or a command stays
text or a terminal cast, so a changed verb is a one-line fix and not a
re-record.

## Files

A course keeps its video sources in `courses/COURSE/video/`:

- `intro.md`: the script, with numbered scenes and what each one shows. A letter
  names a moment inside a scene, as in 4b.
- `intro.vtt`: the captions, required.

The video itself is not in git. The R2 bucket `learn-courses` holds it in
`courses/COURSE/FOLDER/`, as `intro.mp4`, with `intro.vtt` and the poster
`intro.webp`. `FOLDER` is the first 12 characters of a SHA-256 over the three
files. Browsers keep these files for a year, so a new cut goes in a new folder.
`video = "FOLDER"` in `course.toml` shows it on the course page.

## Script

About one minute and 170 words, in one voice. `courses/git/video/intro.md` is
the model:

1. A scene from the learner's own week that goes slightly wrong.
2. Where the tool comes from, or why it is worth their time.
3. The part that confuses people.
4. What the course does about it, how long it takes, and the address.

Every scene is drawn in the course page's own style, without screenshots or
photos. The words in it are real: terminal output, commit messages and commands
come from a real run or source.

## Steps

1. Write `intro.md` from the lesson text. Cut every scene that repeats a page.
2. Record the voice, then time the picture to its words. Use the colours, fonts
   and cover of the course page.
3. Export the `.vtt` file and 1080p H.264 with its index at the front
   (`-movflags +faststart`). Keep captions out of the picture: the player shows
   them.
4. Name the folder:
   `cat intro.mp4 intro.vtt intro.webp | sha256sum | cut -c1-12`.
5. Upload each file from `apps/web`, with its type (`video/mp4`, `text/vtt`,
   `image/webp`):
   `cf r2 objects put courses/COURSE/FOLDER/intro.mp4 --bucket-name learn-courses --file intro.mp4 --content-type video/mp4`.
6. Set `video` in `course.toml`.

Cloudflare Stream bills by the minute stored and watched. Ask before using it.
