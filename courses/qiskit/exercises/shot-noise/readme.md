# Shot noise

`precision=` adds the same Gaussian noise at every value, so it can report
$chevron.l Z chevron.r = 1.1$. Real shots cannot.

Write `shot_noise(value, shots, rng)`: it returns what `shots` measurements of
an observable with expectation value `value` would report. Each shot reads $+1$
with probability $(1 + v) / 2$ and $-1$ otherwise; the estimate is the average
of the readings. Draw with `rng`, a NumPy generator.

At an eigenstate ($v = plus.minus 1$) every shot agrees, so there is no noise.
