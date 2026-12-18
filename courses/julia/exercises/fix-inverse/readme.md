# Fix the inverse

`solve_columns(A, B)` solves `A X = B` for every column of `B` at once. It forms
`inv(A)` first, so it can reuse the inverse for each column. On an
ill-conditioned matrix the answer it returns does not satisfy the equations.

In `fix_inverse.jl`, change `solve_columns` so that the residual
`‖A x − b‖ / ‖b‖` of every column stays near `1e-16`, even for the Hilbert
matrix of size 12.
