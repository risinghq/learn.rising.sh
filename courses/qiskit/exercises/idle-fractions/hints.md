# Hints

1. `circuit.estimate_duration(target, unit="dt")` gives the length of the
   circuit in the same unit as the delays.
2. A qubit can wait more than once. Add up all its delays.
3. `circuit.find_bit(qubit).index` turns a qubit of an instruction into its
   physical index.
