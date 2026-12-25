# Linear algebra that knows its shape

`LinearAlgebra` is a standard library, and the operators in it follow the math:
`A * x` multiplies, `A \ b` solves, `eigvals(A)` finds eigenvalues. This lesson
uses them, then shows why the type of a matrix matters more than its size.

## Solve with a backslash

`A \ b` solves `A x = b` without forming the inverse. It picks a factorisation
from the type of `A`:

```julia
using LinearAlgebra
A = [2.0 1.0; 1.0 3.0]
b = [1.0, 2.0]
x = A \ b
println(x)
println(A * x ≈ b)
println(eigvals(A))
```

```text
[0.2, 0.6]
true
[1.381966011250105, 3.618033988749895]
```

Compare with `≈`, never with `==`. A solve returns the nearest numbers it can
find, and the last digit may differ from the one you expect.

## A matrix with a type

Most matrices in physics are mostly zeros. A chain of masses couples each mass
to its two neighbours, so its matrix has three diagonals and nothing else.
`SymTridiagonal` stores only the diagonal and one off-diagonal:

```julia
n = 5
T = SymTridiagonal(fill(2.0, n), fill(-1.0, n - 1))
println(typeof(T))
println(Matrix(T)[2, :])
```

```text
SymTridiagonal{Float64, Vector{Float64}}
[-1.0, 2.0, -1.0, 0.0, 0.0]
```

`Matrix(T)` builds the full square, which is how you check what a structured
type stands for. The type is the point: `\` and `eigvals` have methods for it.
The solve takes time proportional to `n` and the eigenvalues `n²`, where a dense
matrix needs `n³` for both. That is multiple dispatch on a matrix.

## Size you could not afford

Guess first. A grid has 100,000 points. How much memory does its dense matrix of
`Float64` need?

1. 80 MB.
2. 800 MB.
3. 80 GB.

<details data-answer="3">
<summary>Result</summary>

80 GB. The matrix has 100,000 rows and 100,000 columns, so ten billion entries
of 8 bytes each. Almost all of them are zero.

</details>

The tridiagonal type stores three diagonals and nothing else. It needs two
megabytes, and it solves in a blink:

```julia
n = 100_000
T = Tridiagonal(fill(-1.0, n - 1), fill(2.0, n), fill(-1.0, n - 1))
println(Base.summarysize(T) ÷ 10^6, " MB, a dense matrix would need ", n^2 * 8 ÷ 10^9, " GB")
u = T \ ones(n)
println(length(u))
```

```text
2 MB, a dense matrix would need 80 GB
100000
```

A dense `Matrix(T)` at this size does not fit in memory, and `Matrix` is the
call that tempts you. Keep the structured type until the end of the computation.

## What the type buys in time

Memory is half the story. A dense solve does about `n³/3` multiplications,
whatever zeros the matrix holds. The tridiagonal solve does about `8n`. These
times are the fastest of five runs of `A \ b` on one machine, with the dense
solve using four BLAS threads:

| n    | dense `Matrix` | `Tridiagonal` | dense is slower by |
| ---- | -------------- | ------------- | ------------------ |
| 1000 | 8.44 ms        | 23.2 µs       | 365×               |
| 2000 | 49.6 ms        | 45.8 µs       | 1082×              |
| 4000 | 340 ms         | 140 µs        | 2433×              |

Doubling `n` makes the dense solve six to seven times slower, close to the eight
that `n³` predicts. The tridiagonal solve grows two to three times, close to
linear. The gap grows with every doubling, so at the 100 000 points above the
dense solve would take over an hour even if the matrix fit in memory.

## Never form the inverse

`inv(A) * b` gives the same `x` as `A \ b` in exact arithmetic. In floating
point it does not. The Hilbert matrix, with entries `1/(i + j − 1)`, is the
standard hard case:

```julia
hilbert(n) = [1 / (i + j - 1) for i in 1:n, j in 1:n]
H = hilbert(12)
b = H * ones(12)
by_solve = H \ b
by_inverse = inv(H) * b
println(round(Int, log10(cond(H))))
println(norm(H * by_solve - b) / norm(b) < 1e-14)
println(norm(H * by_inverse - b) / norm(b) < 1e-14)
```

```text
16
true
false
```

`cond(H)` is the condition number. It says how much a relative change in `b` can
grow in `x`. Each power of ten costs one digit of the 16 a `Float64` carries.
The true `x` is all ones. Here is what each method returned:

| n   | `cond(H)` | `\` error in x | `\` residual | `inv` error in x | `inv` residual |
| --- | --------- | -------------- | ------------ | ---------------- | -------------- |
| 8   | 1.5e10    | 6.1e-8         | 1.1e-16      | 3.1e-7           | 9.7e-8         |
| 10  | 1.6e13    | 8.7e-5         | 1.2e-16      | 2.5e-4           | 3.7e-5         |
| 12  | 1.8e16    | 0.13           | 1.0e-16      | 0.26             | 0.029          |

Read the error columns against `cond`. The error stays below `cond × 1e-16`, and
at `n = 12` the worst entry of `x` is 0.71 where it should be 1. No method can
promise better in `Float64`: rounding the entries of `H` and `b` already moves
`x` by that much. More digits help, and `BigFloat` carries about 77. The
residual `‖Hx − b‖/‖b‖` is a different matter. The backslash keeps it at
rounding level for every `n`: its `x` solves a matrix within rounding of `H`.
The inverse loses residual digits as fast as error digits, so it is worse on
both counts. It also costs about three times the work. Write `A \ b` and leave
`inv` for when you need the entries of the inverse themselves.

## Frequencies from eigenvalues

Unit masses on unit springs between two walls obey `x'' = −K x`, where `K` is
the tridiagonal matrix above. Each eigenvector of `K` is a mode, and the
frequency of the mode is the square root of its eigenvalue. The exact answer is
`2 sin(kπ / (2(n+1)))`, so the computation has a closed form to check against:

```julia
w = eigvals(SymTridiagonal(fill(2.0, 4), fill(-1.0, 3)))
println(round.(sqrt.(w); digits = 4))
println(round.([2sin(k * π / 10) for k in 1:4]; digits = 4))
```

```text
[0.618, 1.1756, 1.618, 1.9021]
[0.618, 1.1756, 1.618, 1.9021]
```

`eigvals` of a symmetric matrix returns the values in ascending order, so the
lowest mode comes first.

A mode is a shape that keeps itself. Every mass in mode `k` moves as
`sin(jkπ/(n+1)) cos(ωₖ t)`, so the whole string swings in step and only the size
of the shape changes. Eight masses here:

```figure
chain-modes
```

Mix two modes and the shape is lost: each part swings at its own `ω`, and their
sum changes shape from moment to moment. Any motion of the chain is such a sum,
and `eigen` gives you the parts.

```exercise
chain-modes
poisson
fix-inverse
```
