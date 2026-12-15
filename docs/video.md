# Video

A video shows what text cannot: why a course exists and one real pass through
the `rising pull`, edit, `rising test` loop. It never holds the only copy of an
instruction. A flag or a command stays text or a terminal cast, so a changed
verb is a one-line fix and not a re-record.

No course has a video yet. This page is the path for the first one.

## Files

A course keeps its video sources in `courses/COURSE/video/`:

- `intro.md`: the script, from the template below.
- `intro.vtt`: the captions, required.

The video itself is not in git. It is `COURSE/intro.mp4` in the R2 bucket
`learn-courses`, next to the course pack.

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
4. Upload both to R2 with `cf r2 object put learn-courses/COURSE/intro.mp4` and
   `.../intro.vtt`.
5. Embed with a `<video controls>` element and a `<track kind="captions">`. No
   third-party player.

Cloudflare Stream bills by the minute stored and watched. Ask before using it.
