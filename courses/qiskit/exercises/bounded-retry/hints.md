# Hints

1. Open the loop with `with circuit.for_loop(range(tries)):`.
2. Inside the loop, `with circuit.if_test((bit, 1)):` opens the block that calls
   `circuit.break_loop()`.
3. The `if` comes after the measurement, inside the loop.
