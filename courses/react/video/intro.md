# React intro

Length: 61 seconds. The broken code and the chat's log are the exercises' own.
The diagram of the ads tools is drawn, not measured.

The numbers name the scenes, and the letters name the moments inside one.

## 1. The scoreboard (0:00)

Voice: You're making a small scoreboard, and it has a button that's worth three
points. In the code, the button adds one, and then it adds one, and then it adds
one. You click it, and the score goes up by one. There's no error anywhere.

- 1a: a scoreboard at 0, with a +3 button.
- 1b: its code opens beside it, and a pointer comes in from the edge.
- 1c: one click, and the score is 1.
- 1d: a note: no errors.

## 2. Where React comes from (0:14)

Voice: React comes from Facebook, and it started with the team that built the
tools for their ads, because the code that kept those pages up to date had
gotten too complicated. So in React you don't change the page. You describe how
it should look, and React changes it for you.

- 2a: four events, each wired to four parts of the page.
- 2b: the wires now go through your component, and React changes the parts.

## 3. The confusing part (0:28)

Voice: That's also the confusing part. Your component runs again whenever
something changes, and each run only knows the score from when it started. So
all three lines read the same old number, and each one adds one to it.

- 3a: two runs of the component, one with a score of 0 and one with 1.
- 3b: in the first run, each line becomes `setScore(0 + 1)`.

## 4. It helps to know why (0:40)

Voice: An AI can fix that button for you. But the next one is a cart that never
updates, and then a chat that keeps reconnecting, so it helps to know why.

- 4a: the fix, `setScore((s) => s + 1)`.
- 4b: a cart that is still empty after two clicks.
- 4c: a chat's log that opens and closes the same room.

## 5. The course (0:49)

Voice: That's what this course is for. We give you components that are already
broken, you fix them on your own computer, and a test tells you when they work.

- 5a: four exercises.
- 5b: `rising test` passes on `fix-add-three`.

## 6. The end card (0:56)

Voice: It takes about four hours, and you can do it one lesson at a time.

The course cover and the address.

## Credits

Icons: Tabler Icons, MIT.
