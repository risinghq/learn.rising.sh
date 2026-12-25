# Numerical Methods intro

Length: 62 seconds. The curves, their errors and the output of `curve.py` are
computed. The paper is real, and its card is drawn.

The numbers name the scenes, and the letters name the moments inside one.

## 1. More data (0:00)

Voice: You measured something at a few points, and you want to know what happens
in between, so you draw a curve that goes through all of them. With five points
it looks rough. So you take eleven, because more data should give you a better
curve, and it gets worse. With twenty one points, the curve is off by sixty, and
the thing you're measuring never goes above one.

- 1a: five points, and the curve through them.
- 1b: eleven points, and a curve that swings up near both ends.
- 1c: twenty-one points. The picture zooms out to fit a curve that is off by 60.

## 2. Runge's example (0:21)

Voice: A mathematician called Carl Runge wrote about this in nineteen oh one,
and people still test their methods on his example.

- 2a: the title of his paper.
- 2b: his function, `1 / (1 + 25x²)`, and its curve.

## 3. The confusing part (0:28)

Voice: The confusing part is that your code has no bug. The points were equally
spaced, and that was the problem. If you take the same number of points, but put
more of them near the ends, the error almost goes away.

- 3a: the code that draws the curve, with no bug in it.
- 3b: the twenty-one equally spaced points again.
- 3c: the same number of points move towards the ends, and the curve is off by
  0.015.

## 4. A library (0:40)

Voice: There are libraries that do this for you, and they're good. But when the
answer looks strange, it helps to know what they're doing.

SciPy draws the same curve and answers -58.5, where the real value is 0.04.

## 5. The course (0:46)

Voice: That's what this course is for. You write the methods yourself in plain
Python, for finding roots, fitting curves, and working out derivatives and
integrals, and a test on your own computer checks each one.

- 5a: four exercises.
- 5b: `rising test` passes on `lagrange`.

## 6. The end card (0:58)

Voice: It takes about three hours, and you can do it one lesson at a time.

The course cover and the address.

## Credits

Icons: Tabler Icons, MIT.
