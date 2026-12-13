# More layers, more noise

NEAT simulates your circuit, converted to Clifford, without noise and with
noise. The mean absolute difference between the two is the figure to compare.
Simulate `cliff_pubs` with the backend's noise model, with `seed_simulator=1`,
and store the result in `noisy`. Before reading the result, bet in `prediction`
whether the difference at 3 layers will be `"smaller"`, `"similar"` (within one
percentage point) or `"greater"` than at 1 layer.
