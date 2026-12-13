# Hints

1. A PUB is a tuple: the circuit, the parameter values and the shots.
2. Build the list of PUBs before calling `run`, and call it once. Each result
   keeps the order of its PUB.
3. With `get_counts()` and `num_shots` of each result you get the fraction of
   ones. Subtract `exact_p1` and take the absolute value.
