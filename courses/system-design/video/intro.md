# System design intro

Length: 64 seconds. The numbers are the course's own. Instagram's slow moments
are drawn, not measured, and so is the chat.

The numbers name the scenes, and the letters name the moments inside one.

## 1. One famous link (0:00)

Voice: You built a small service that makes short links. It works, there's a
cache in front of the database, and most days nobody thinks about it. Then
somebody famous shares one of your links, and now two hundred thousand people a
second want the same one. So you add more cache servers, which is the normal
thing to do, and nothing gets better. Each link lives on one of those servers,
so everybody is still waiting for the same one.

- 1a: a few requests go through servers and caches to the database.
- 1b: a crowd arrives, and one cache turns red.
- 1c: two more caches join, and the same one stays red.
- 1d: the others fade, because only one of them has the link.

## 2. Instagram (0:25)

Voice: Instagram had a problem like this. Every so often the whole app slowed
down, and the cause was usually a new photo from Justin Bieber.

- 2a: a line of how long the app takes to answer, with sudden peaks.
- 2b: the last peak gets its cause.

## 3. The confusing part (0:33)

Voice: The confusing part is that there isn't one right answer. An AI will draw
you a diagram with every box in it, and it'll look good. But you still have to
know which boxes you need, and you find that out with small sums, like how many
requests a second, how much data, and what happens when one part stops.

- 3a: a chat draws fifteen boxes.
- 3b: ten of them fade.
- 3c: three small sums, one for each question.

## 4. The course (0:51)

Voice: That's what this course is for. You design that link service one piece at
a time, you write down your reasons, and then you check them against what a good
answer should cover.

- 4a: four exercises.
- 4b: the reasons for one of them are typed in `design.md`.
- 4c: what a good answer covers opens beside it.

## 5. The end card (1:00)

Voice: It takes about three hours, and you can do it one lesson at a time.

The course cover and the address.

## Credits

Icons: Tabler Icons, MIT.
