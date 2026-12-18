# Hints

1. The log of the weight of level `i` is `ln_g[i] - energies[i] / kT`.
2. Subtract the largest log weight from all of them before you call `exp`. The
   shift cancels when you divide by the sum.
3. Take `U` and `<E^2>` as weighted means. Then `C = (<E^2> - U**2) / kT**2`.
