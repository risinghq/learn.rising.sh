# Estimate pi

In `estimate_pi.py`, write `estimate_pi(n, seed)`. Draw `n` points $( x , y )$
with both coordinates uniform in $[ 0 , 1 )$ and count the ones with $x^2 + y^2
< 1$. They fall in a quarter of the unit circle, so that count over `n`
estimates $pi / 4$. Return the estimate of $pi$.

The same `seed` must give the same result on every call. The grade asks for 3
times the speed of a plain Python loop with `random.random()`, and checks that
`estimate_pi` stays compiled.
