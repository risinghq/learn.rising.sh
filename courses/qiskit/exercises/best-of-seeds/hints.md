# Hints

1. Each seed gives a different routing, so you have to compare the results, not
   just transpile.
2. Walk `seeds` and keep in `best` the circuit with the fewest `cx` seen so far.
3. Inside the loop, transpile, count the `cx` with `count_ops()` and replace
   `best` if it is still empty or this circuit has fewer.
