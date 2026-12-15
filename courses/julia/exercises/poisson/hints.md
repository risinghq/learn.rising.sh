# Hints

1. The points are `x = h .* (1:n)`, and the right side is `h^2 .* f.(x)`.
2. `Tridiagonal(lower, diagonal, upper)` takes three vectors. The diagonal holds
   `n` twos. The two others hold `n - 1` entries of −1.
3. `A \ b` on a `Tridiagonal` runs in O(n) time and memory.
