# Hints

1. `A \ B` accepts a matrix `B` and solves every column with one factorisation.
2. If you must reuse the factorisation across calls, keep `F = lu(A)` and write
   `F \ b`. It is as cheap as multiplying by the inverse and keeps the accuracy.
3. `pinv` and the normal equations `A'A x = A'b` also avoid `inv`, and both lose
   digits on the Hilbert matrix.
