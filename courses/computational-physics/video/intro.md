# Computational physics intro

Length: 62 seconds. The motion of the mass, its energies and the paths of the
three stars are computed. The comet's orbit is drawn.

The numbers name the scenes, and the letters name the moments inside one.

## 1. The obvious loop (0:00)

Voice: You're simulating a mass on a spring, and you write the obvious loop. You
move the position a little, you change the speed a little, and you repeat. The
plot looks fine at first. Then you let it run, and the mass swings further and
further out, until it has seven times the energy it started with, and nothing
was pushing it. So you make the step smaller, which is what everybody tries. It
helps, but it only takes longer to go wrong, because the extra energy comes from
the method itself.

- 1a: a mass on a spring, the loop in `spring.py` and an empty plot.
- 1b: the plot grows as the mass swings, wider each time.
- 1c: it has seven times the energy.
- 1d: `dt` drops from 0.1 to 0.05, and the energy still grows seven times, just
  later.

## 2. Leapfrog (0:28)

Voice: There's a method called leapfrog that's almost the same loop, and it
doesn't have this problem.

- 2a: the loop becomes leapfrog in the same window, and the swings keep their
  size.

## 3. Halley's Comet (0:33)

Voice: Astronomers used it by hand in nineteen oh nine, to work out the orbit of
Halley's Comet.

The comet goes around its long orbit, with the Sun near one end.

## 4. The confusing part (0:38)

Voice: The confusing part is that both versions run, and neither one gives you
an error. An AI can write you either of them, so you're the one who has to
notice.

- 4a: both programs run in a terminal and print an energy.
- 4b: the first energy is 10479.578, and it should still be 0.5.

## 5. The course (0:46)

Voice: That's what this course is for. You write each simulation yourself, from
that spring up to three stars that chase each other in a figure eight, and a
test on your own computer checks the numbers.

- 5a: four exercises.
- 5b: three stars follow each other along a figure eight.
- 5c: `rising test` passes on `figure-eight`.

## 6. The end card (0:56)

Voice: It takes about twenty three hours, and you can do it one lesson at a
time.

The course cover and the address.

## Credits

Icons: Tabler Icons, MIT.
