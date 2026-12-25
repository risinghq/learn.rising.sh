# Julia intro

Length: 62 seconds. The sum and its two times come from real runs, and the
quotes are from the post that announced Julia.

The numbers name the scenes, and the letters name the moments inside one.

## 1. Two versions (0:00)

Voice: You have an idea for a simulation, so you write it in Python. It works,
but the loop is slow, so you rewrite that part in C. Now there are two versions,
and the one you can read isn't the one that runs.

- 1a: a short simulation in Python.
- 1b: its loop is marked.
- 1c: the same function is typed in C beside it.
- 1d: a note under each: the one you can read, and the one that runs.

## 2. Greedy (0:13)

Voice: In twenty twelve, four people announced a language called Julia, and they
said they made it because they were greedy. They wanted the speed of C, in
something as usable as Python.

- 2a: "Why We Created Julia", with its authors and date.
- 2b: two of the things they wanted.

## 3. The confusing part (0:23)

Voice: And it mostly works, which is the confusing part. You move your code
over, it looks about the same, it gives you the same answer, and sometimes it's
still slow. The reason is usually small, like a list that's allowed to hold
anything, so Julia has to check what each number is before it can add it.

- 3a: a sum over a list, which takes 0.52 seconds.
- 3b: the list opens beside it, and every number in it is asked what it is.
- 3c: `[]` becomes `Float64[]`, the questions go, and the same sum takes 0.014
  seconds.

## 4. The course (0:40)

Voice: That's what this course is for. You already know how to program, so we
start with what's different. You repair a type that slows everything down, you
write a small number that works out derivatives on its own, and you solve an
equation so big that the full matrix wouldn't fit in your computer. A test tells
you when it's right.

- 4a: four exercises.
- 4b: a matrix with three diagonals: 320 GB in full, 5 MB without its zeros.
- 4c: `rising test` passes on `poisson`.

## 5. The end card (0:57)

Voice: It takes about three hours, and you can do it one lesson at a time.

The course cover and the address.

## Credits

Icons: Tabler Icons, MIT.
