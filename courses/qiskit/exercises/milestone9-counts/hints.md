# Hints

1. Each zero bit adds one and each one bit subtracts one, weighted by how many
   times the bitstring appeared.
2. Add up the values of `counts` to get the total shots and divide at the end.
3. The form is
   `sum(count * sum(1 if bit == "0" else -1 for bit in ___) for bitstring, count in counts.items()) / (___ * shots)`.
