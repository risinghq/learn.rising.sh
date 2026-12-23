# Video

A video shows what text cannot: why a course exists and one real pass through
the `rising pull`, edit, `rising test` loop. It never holds the only copy of an
instruction. A flag or a command stays text or a terminal cast, so a changed
verb is a one-line fix and not a re-record.

No course page shows one now.

## Files

A course keeps its video sources in `courses/COURSE/video/`:

- `intro.md`: the script, from the template below.
- `intro.vtt`: the captions, required.

The video itself is not in git. The R2 bucket `learn-courses` holds it in
`courses/COURSE/FOLDER/`, as `intro.mp4`, with `intro.vtt` and the poster
`intro.webp`. `FOLDER` is the first 12 characters of a SHA-256 over the three
files. Browsers keep these files for a year, so a new cut goes in a new folder.
`video = "FOLDER"` in `course.toml` shows it on the course page.

## Script template

```md
# COURSE intro

Length: 2 to 4 minutes. One idea per scene.

## 1. Why (20 s)

Voice: one sentence on who the course is for and what they can do after it.
Screen: the course title card.

## 2. What you build (40 s)

Voice: the final exercise and why it matters. Screen: the finished result.

## 3. The loop (60 s)

Voice: pull one real exercise, edit it, run the test, see it pass. Screen: the
terminal and the editor.

## 4. Start (10 s)

Voice: the URL. Screen: learn.rising.sh/COURSE.
```

## Steps

1. Write `intro.md` from the lesson text. Cut every scene that repeats a page.
2. Record the screen and voice, or make a presenter take with the `heygen`
   skill.
3. Cut dead air and burn word-timed captions with the `video-edit` skill. Export
   1080p H.264 and the `.vtt` file.
4. Name the folder:
   `cat intro.mp4 intro.vtt intro.webp | sha256sum | cut -c1-12`.
5. Upload each file from `apps/web`, with its type (`video/mp4`, `text/vtt`,
   `image/webp`):
   `cf r2 objects put courses/COURSE/FOLDER/intro.mp4 --bucket-name learn-courses --file intro.mp4 --content-type video/mp4`.
6. Set `video` in `course.toml`.

Cloudflare Stream bills by the minute stored and watched. Ask before using it.
