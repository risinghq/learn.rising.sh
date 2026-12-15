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
type stands for. The type is the point: `\` and `eigvals` have methods for it
that run in time proportional to `n`, not `n³`. That is multiple dispatch on a
matrix.

## Size you could not afford

A grid of 100 000 points gives a dense matrix of 80 GB. The tridiagonal one
needs two megabytes, and it solves in a blink:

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

```exercise
chain-modes
poisson
```
