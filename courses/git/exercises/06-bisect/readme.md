# Bisect: which commit broke the simulation

`simulate.py` integrates a harmonic oscillator and exits with an error when the
energy drifts more than 1e-3. At the tip of `main` it fails. At the first commit
it worked. There are 40 commits and every one changes `simulate.py`.

Find the first bad commit and write its hash in `answer.txt`.

Start with:

```sh
rising pull git/06
cd 06-bisect
python simulate.py
```

Run `rising test` to check your work. If you are stuck, `rising hint` prints
hints.
