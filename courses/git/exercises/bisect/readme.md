# Bisect: which commit broke the simulation

`simulate.py` integrates a harmonic oscillator and exits with an error when the
energy drifts more than 1e-3. At the tip of `main` it fails. At the first commit
it worked. There are 40 commits and every one changes `simulate.py`.

Find the first bad commit and write its hash in `answer.txt`.

Run `python3 simulate.py` to see it fail.
