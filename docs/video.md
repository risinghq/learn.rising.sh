# Video

A video shows what text cannot: why a course exists and what its exercises feel
like. It never holds the only copy of an instruction. A flag or a command stays
text or a terminal cast, so a changed verb is a one-line fix and not a
re-record.

## Files

`courses/COURSE/video/intro.md` holds the script, with numbered scenes and what
each one shows. A letter names a moment inside a scene, as in 4b.

The video itself is not in git, and neither are its captions, which the build
makes from the voice. The R2 bucket `learn-courses` holds it in
`courses/COURSE/FOLDER/`, as `intro.mp4`, with `intro.vtt` and the poster
`intro.webp`. `FOLDER` is the first 12 characters of a SHA-256 over the three
files. Browsers keep these files for a year, so a new cut goes in a new folder.
`video = "FOLDER"` in `course.toml` puts a "Watch the intro" button in the
course page's hero, which plays the video in a dialog. The player is
`VideoPlayer` from [@risinghq/ui](https://ui.rising.sh/components/video-player).

## Script

About one minute and 170 to 210 words, in one voice. The script follows one
problem from the learner's own work: what they did, what they saw, what they
tried next, and what explained it. The order comes from the problem, so two
courses need not have the same parts.

- Show the surprise. Do not announce it with "the confusing part is".
- Make a case that somebody who knows the subject would accept. The Julia intro
  shows a function that takes a new kind of number, which C and Python cannot do
  as well. "Python is slow" was not enough.
- Say where the tool comes from only where the story needs it.
- End with what the learner does in the course and how long it takes.

Every scene is drawn in the course page's own style, without screenshots or
photos. The words in it are real: terminal output, commit messages and commands
come from a real run or source.

## Scenes

The picture is code, in `packages/video/src/`:

- `COURSE/storyboard.ts`: the length, and when each numbered moment starts in
  the voice.
- `COURSE/`: one component per scene, with its layout in a stylesheet beside it.
  `index.tsx` lists them in order. Two numbers share a component when one
  drawing carries on from the first to the second.
- `kit/`: what every course shares. The windows, terminal, code and its edits,
  run button, chat bubble, plot, box diagram, commit graph and icons, the
  colours and fonts in `tokens.css`, and every movement in `motion.ts`. The last
  scenes of every video are the same three parts: `ExerciseList`, `TestRun` and
  `EndCard`.

An element says how it moves in its `ref`, and counts its time from a moment:

```tsx
<Terminal title="analysis" ref={rises(at("4a", 0.2))}>
  <Command at={at("4a", 0.85)} pace={0.06}>
    git pull
  </Command>
</Terminal>
```

So a new start for 4a in the storyboard moves everything that counts from 4a. A
scene holds no colour, font or easing of its own. When it needs a new part or
movement, add it to `kit/`.

The player lays the captions and its controls over the bottom of the picture. A
scene keeps its content above y = 900 of the 1080, and only a line or a
background may cross the strip below. A caption is one line of up to 50
characters.

`mise run build:video COURSE MEDIA_DIR` reads `cut/voice.mp3` and
`cut/words.json` (each word with its start and end) from `MEDIA_DIR`. It writes
the page to `work/` for the [HyperFrames](https://hyperframes.heygen.com)
renderer, and the captions to `cut/`.

## Steps

1. Write `intro.md` from the lesson text. Cut every scene that repeats a page.
2. Record the voice, then time the picture to its words. Use the colours, fonts
   and cover of the course page.
3. Export the captions as `.vtt` and the picture as 1080p H.264 with its index
   at the front (`-movflags +faststart`). Keep captions out of the picture: the
   player shows them.
4. Name the folder:
   `cat intro.mp4 intro.vtt intro.webp | sha256sum | cut -c1-12`.
5. Upload each file from `apps/web`, with its type (`video/mp4`, `text/vtt`,
   `image/webp`):
   `cf r2 objects put courses/COURSE/FOLDER/intro.mp4 --bucket-name learn-courses --file intro.mp4 --content-type video/mp4`.
6. Set `video` in `course.toml`.

Cloudflare Stream bills by the minute stored and watched. Ask before using it.
