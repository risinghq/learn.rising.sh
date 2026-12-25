# Computational physics intro

Length: 67 seconds. The motion of the mass, its energies and the paths of the
three stars are computed. The comet's orbit is drawn.

The numbers name the scenes, and the letters name the moments inside one.

## 1. The obvious loop (0:00)

Voice: You're simulating a mass on a spring, and you write the obvious loop. You
move the position a little, you change the speed a little, and you repeat. The
plot looks fine at first. Then you let it run, and the mass swings further and
further out, so you stop it and check the energy. It's seven times what it
started with, and nothing was pushing the mass. So you go back to the code and
make the step half as big, which is what everybody tries. It looks better for a
while, but it ends up in the same place, only later, because the extra energy
comes from the method itself.

- 1a: a mass on a spring, the loop in `spring.py` and an empty plot.
- 1b: the pointer presses Run, and the plot grows as the mass swings, wider each
  time.
- 1c: the pointer presses Stop. The mass and the plot turn grey, and the energy
  is 7 times what it was.
- 1d: a click in the code, `0.1` is deleted and `0.05` is typed. The next run
  grows 7 times again, just later.

## 2. Leapfrog (0:33)

Voice: So let's change the method. This one is called leapfrog, it's almost the
same loop, and now the energy stays where it was.

- 2a: the pointer selects the line that moves the mass, and three lines are
  typed in its place. The same window runs them, and the swings keep their size.

## 3. Halley's Comet (0:40)

Voice: Astronomers used it by hand in nineteen oh nine, to work out the orbit of
Halley's Comet.

The comet goes around its long orbit, with the Sun near one end.

## 4. No error (0:45)

Voice: Both versions run, and neither one gives you an error. An AI can write
you either of them, so it's up to you to check the energy.

- 4a: both programs run in a terminal and print an energy.
- 4b: the first energy is 10479.578, and it should still be 0.5.

## 5. The course (0:53)

Voice: In this course you write each simulation yourself, from that spring up to
three stars that chase each other in a figure eight, and a test on your own
computer checks the numbers.

- 5a: four exercises.
- 5b: three stars follow each other along a figure eight.
- 5c: `rising test` passes on `figure-eight`.

## 6. The end card (1:02)

Voice: It takes about twenty three hours, and you can do it one lesson at a
time.

The course cover and the address.

## Credits

Icons: Tabler Icons, MIT.
