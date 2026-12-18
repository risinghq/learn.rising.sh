# Hints

1. `pair.copy()` gives a circuit you can change without touching the original.
   `add_register(ClassicalRegister(2, "c"))` gives it two bits named `c`.
2. After the two `h` gates, `measure([0, 1], [0, 1])` measures qubits 0 and 1
   into bits 0 and 1. `measure_all` would also measure the third qubit of
   `coins`.
3. Run `StatevectorSampler().run([circuit], shots=1024).result()` and read
   `result[0].data.c.get_counts()`. Add `counts.get("01", 0)` and
   `counts.get("10", 0)` and compare the sum with `0.05 * 1024`.
