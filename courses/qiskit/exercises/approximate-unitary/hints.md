# Hints

1. `approximation_degree` is 1.0 when the synthesis is exact. A smaller value
   lets the transpiler trade exactness for fewer gates.
2. Try values between 1 and 0.9 and see how many `ecr` each one prints.
3. Change only `degree`. Look for the highest value that leads to 2 `ecr`.
