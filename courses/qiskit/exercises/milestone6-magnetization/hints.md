# Hints

1. Each string contributes according to its bits and how many times it appeared:
   `0` gives `+1` and `1` gives `-1`.
2. Loop over `counts.items()` and, inside, over each qubit; normalize at the end
   by `n` and by the shots.
3. The shape is `total += times * (1 - 2 * int(bits[___]))` and
   `return total / (___ * shots)`.
