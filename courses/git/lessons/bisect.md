# Bisect

A test that used to pass now fails, and there are 40 commits in between. You do
not have to read them. `git bisect` finds the commit that broke it in about 6
tests.

## Search by halves

Give git one commit that fails and an older one that works. It checks out a
commit between them, you say whether that one works, and git drops the half that
cannot hold the culprit:

```sh
git bisect start BAD GOOD
git bisect run python3 simulate.py
git bisect reset
```

`git bisect run` answers for you with a script. It reads the script's exit code:
0 is good, 125 means "this commit cannot be tested", and any other value from 1
to 127 is bad. A value of 128 or more stops the search. You can see this in
`builtin/bisect.c`, near line 1261.

If a commit does not build, exit with 125 so that bisect skips it instead of
calling it bad.

```exercise
bisect
```

## How many tests it takes

Guess first. A history of 40 commits took about 6 tests. How many does one of
1000 commits take?

1. About 10.
2. About 60.
3. About 150.

<details data-answer="1">
<summary>Result</summary>

The first. Halving 1000 ten times leaves one commit. A history 25 times longer
costs about five more tests.

</details>

Each test halves the commits still in doubt, so the number of tests grows with
the logarithm of the history, not with its length. On a straight history with
the first bad commit two thirds of the way along, `git bisect run` needed 3
tests for 8 commits, 5 for 40, 6 for 64 and 10 for 1000. Testing each commit in
turn would have needed up to 999 runs for the last one.

The choice of midpoint is in `bisect.c:281`, `do_find_bisection`. With merges in
the history, splitting a list in two is not enough: the function counts how many
commits each candidate reaches and picks the one closest to half.

## When a test gives a wrong answer

Move the sliders, then switch to the test that gives one wrong answer.

```figure
bisect
```

Bisect trusts every answer. It never tests a commit twice, so one wrong answer
puts the culprit in the half it throws away, and every later test narrows in on
the wrong commit. The search still ends on a commit, so the result does not tell
you that anything went wrong.

A simulation that fails 5% of the time for reasons unrelated to the bug, such as
a random seed or a timeout, gives six right answers in a row with probability
0.95⁶ = 0.74. A quarter of those searches name the wrong commit. Fix the seed,
or make the script run the test three times and exit with the majority, before
you hand it to `git bisect run`.
