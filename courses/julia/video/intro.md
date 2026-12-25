# Julia intro

Length: 72 seconds. The slopes, the times and the sizes come from real runs, and
the quotes are from the post that announced Julia. `Dual` also needs
subtraction, conversion and promotion to run; the video leaves them out, and the
lesson has them.

The numbers name the scenes, and the letters name the moments inside one.

## 1. The pendulum (0:00)

Voice: You wrote a function that simulates a pendulum. You give it a starting
angle, and it tells you where the pendulum ends up. Now you want to know how
much that answer changes if you start a tiny bit further out, so you need a
derivative.

- 1a: `swing` in `pendulum.jl`, and a pendulum that starts at 1 and ends at
  -0.9992.
- 1b: a second pendulum starts a little further out, and an arc marks how far
  apart the two end.

## 2. A new kind of number (0:13)

Voice: In Julia, you can make a new kind of number for that, one that carries
its own slope. You write down how to add it, how to multiply it, and how to take
its sine. Then you give it to the same function, without changing a single line,
and the derivative comes out, right to fourteen digits.

- 2a: `dual.jl`: a number with a value and a slope.
- 2b: how to add it, multiply it and take its sine.
- 2c: back at the same function, unchanged. It gets a `Dual` and gives the
  slope, right to 14 digits.

## 3. Compiled again (0:28)

Voice: Python can do this too, but it gets a lot slower. Julia compiles your
function again for the new number, so ten million steps take a quarter of a
second.

- 3a: ten million steps in Python: 1.5 s with plain numbers, 10.1 s with a
  slope.
- 3b: in Julia: 0.19 s compiled for `Float64`, 0.25 s compiled for `Dual`.

## 4. Greedy (0:38)

Voice: The four people who made Julia said they did it because they were greedy.
They wanted the speed of C, in something as usable as Python.

- 4a: "Why We Created Julia", with its authors and date.
- 4b: two of the things they wanted.

## 5. A list of anything (0:46)

Voice: But that speed depends on Julia knowing your types. If you put your
numbers in a list that's allowed to hold anything, the same sum takes almost
forty times longer.

- 5a: a sum over a `Float64[]` list, which takes 0.014 s.
- 5b: `Float64[]` becomes `[]`, and every number in the list is asked what it
  is.
- 5c: the same sum takes 0.52 s.

## 6. The course (0:55)

Voice: So in this course you write that number yourself, you repair code that
hides its types, and you solve an equation so big that the full matrix wouldn't
fit in your computer.

- 6a: four exercises.
- 6b: a matrix with three diagonals: 320 GB in full, 5 MB without its zeros.
- 6c: `rising test` passes on `poisson`.

## 7. The end card (1:09)

Voice: It takes about three hours, and a test tells you when each one is right.

The course cover and the address.

## Credits

Icons: Tabler Icons, MIT.
