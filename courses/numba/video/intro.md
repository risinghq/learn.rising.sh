# Numba intro

Length: 67 seconds. The times, the error, the machine code and the wrong
histogram come from real runs. The chat is drawn.

The numbers name the scenes, and the letters name the moments inside one.

## 1. Every pair (0:00)

Voice: You wrote a loop in Python that looks at every pair of particles, and
with a hundred particles it's quick. Then you try a thousand, which is ten times
as many, and it's a hundred times as much work, because every particle has to
meet all the others.

- 1a: the loop in `energy.py`, and a hundred particles with a line for each
  pair.
- 1b: that picture shrinks to one square of a hundred.

## 2. One word (0:14)

Voice: So you ask ChatGPT to make it faster, and it tells you to put one word
above your function. You run it, and it's slower. Then you run it again, and
it's more than a hundred times faster.

- 2a: the chat suggests `@njit`.
- 2b: the terminal takes the chat's place. The first call takes 0.89 s against
  0.18 s in plain Python, and the second takes 0.0007 s.

## 3. Where Numba comes from (0:25)

Voice: That word comes from Numba, which was started in twenty twelve by the
same person who created NumPy. The first time you call your function, Numba
translates it into machine code, and that's what you were waiting for.

- 3a: Travis Oliphant's two projects on a line, NumPy in 2006 and Numba in 2012.
- 3b: the function, and the machine code it becomes.

## 4. A page of errors (0:37)

Voice: But on some functions, that same word gives you a page of strange errors.
This one returns a zero in one place and an array in another, which Python never
minded, but Numba needs to know which one it's getting. Or you run the loop on
all your cores, and it's fast, and the answer is wrong.

- 4a: `python rescale.py` prints Numba's own page of errors.
- 4b: `rescale.py`, with its two kinds of answer marked. Python takes either
  one, and Numba asks which.
- 4c: a histogram of 10,000,000 values that counted 4,400,265.

## 5. The course (0:54)

Voice: So in this course we give you functions that are slow, or that don't
compile, and you fix them on your own computer, while a test checks that they're
fast and still right.

- 5a: four exercises.
- 5b: `rising test` passes on `pair-energy`.

## 6. The end card (1:03)

Voice: It takes about three hours.

The course cover and the address.

## Credits

Icons: Tabler Icons, MIT.
