# Functions, ranges and the dot

Julia code for a formula looks like the formula. This lesson covers the three
pieces you use on every page of numerical Julia: short functions, ranges and
broadcasting. At the end you integrate a function with them.

You need to know a loop and a function in some language, such as Python or
MATLAB.

## Functions

A function whose body is one expression fits on one line. A number written right
before a variable multiplies it, so `3x^2` means $3 x^2$:

```julia
f(x) = 3x^2 + 1
println(f(2))
square = x -> x^2
println(square(1.5))
```

```text
13
2.25
```

`x -> x^2` is a function with no name, like Python's `lambda`. You pass one
wherever a function is expected, as `integrate(x -> x^2, 0, 1)`.

## Ranges

`range` gives evenly spaced points with both ends included. It stores only the
start, the step and the length, and `collect` turns it into a vector:

```julia
x = range(0, 1; length = 5)
println(collect(x))
println(x[1], " ", x[end])
```

```text
[0.0, 0.25, 0.5, 0.75, 1.0]
0.0 1.0
```

Indexing starts at 1, and `end` inside the brackets is the last index.

## The dot

A dot after a function name applies it to every element. A dot before an
operator does the same for the operator:

```julia
y = x .^ 2 .+ 1
println(y)
println(sin.([0, π/2]))
```

```text
[1.0, 1.0625, 1.25, 1.5625, 2.0]
[0.0, 1.0]
```

Julia fuses the dots of one expression into a single loop, so `x .^ 2 .+ 1`
builds one new array, not two. Any function works with the dot, including your
own: `f.(x)` evaluates `f` at every point of `x`.

### Before you run it, guess

`f` above takes one number. What does `f(x)` do when `x` is the range?

1. It returns `f` at every point, like `f.(x)`.
2. It fails.

<details data-answer="2">
<summary>Result</summary>

It fails with `MethodError: no method matching ^(::StepRangeLen, ::Int64)`. For
arrays, `^` means the matrix power, and a range is not a square matrix. Julia
applies a function elementwise only where you write the dot, so the code says
which operation you meant.

</details>

## What fusion saves

Here is one formula, the length $sqrt(x^2 + y^2)$ of each vector $(x, y)$,
written three ways. The first builds it one line at a time, the second writes it
as one dotted expression, and the third writes into an array that already
exists:

```julia
x = rand(1000); y = rand(1000)
function steps(x, y)
    a = x .^ 2
    b = y .^ 2
    c = a .+ b
    sqrt.(c)
end
fused(x, y) = @. sqrt(x^2 + y^2)
inplace!(out, x, y) = (@. out = sqrt(x^2 + y^2); out)
out = similar(x)
steps(x, y); fused(x, y); inplace!(out, x, y)
println(@allocated steps(x, y))
println(@allocated fused(x, y))
println(@allocated inplace!(out, x, y))
```

```text
32288
8072
0
```

`@.` puts a dot on every call and operator in the expression, so
`@. sqrt(x^2 + y^2)` means `sqrt.(x .^ 2 .+ y .^ 2)`. Each line of `steps` is
its own loop and its own array: four arrays of 1000 floats. The fused version
makes one, the answer. The in-place version makes none.

Bytes are not the whole cost. Each line of `steps` reads its inputs from memory
and writes its result back, and the next line reads that result again. Step
through the order the work happens in:

```figure
fusion
```

Per element, `steps` moves nine numbers between the processor and memory and the
fused loop moves three: read `x`, read `y`, write `out`. The middle values never
leave the processor. On arrays of $10^7$ elements, on one core:

| Version                              | Time    | Memory asked for |
| ------------------------------------ | ------- | ---------------- |
| One array per line                   | 176 ms  | 320 MB           |
| Fused, `@. sqrt(x^2 + y^2)`          | 45 ms   | 80 MB            |
| In place, `@. out = sqrt(x^2 + y^2)` | 12.7 ms | 0                |

The fused version still spends most of its time getting 80 MB of fresh memory
from the system. When a loop calls the same formula many times, allocate `out`
once outside it and write into it.

Fusion stops at a call without a dot. In `x .+ sum(y .^ 2)` the `sum` needs a
whole array, so `y .^ 2` is built first; only the outer `.+` is a fused loop.

## The trapezoid rule

The trapezoid rule replaces a curve by straight segments between $n + 1$ points
$x_0 , ... , x_n$, a step $h$ apart. Each segment adds a trapezoid of area $h
thin ( f ( x_i ) + f ( x_(i + 1) ) ) / 2$. Inner points belong to two trapezoids
and the two ends to one, so

$$
integral_a^b f ( x ) thin d x approx h lr((inline(1/2) f ( x_0 ) + f ( x_1 ) + ... + f ( x_(n - 1) ) + inline(1/2) f ( x_n )))
$$

Its error falls with $h^2$: twice the points, a quarter of the error. With a
range and a dot, the rule is three lines of Julia.

## Simpson's rule

Straight segments miss every bend of the curve. Simpson's rule puts a parabola
through each pair of intervals instead, and the weights become $1 , 4 , 2 , 4 ,
... , 2 , 4 , 1$, times $h / 3$:

$$
integral_a^b f ( x ) thin d x approx h / 3 lr((f ( x_0 ) + 4 f ( x_1 ) + 2 f ( x_2 ) + ... + 4 f ( x_(n - 1) ) + f ( x_n )))
$$

Its error falls with $h^4$: twice the points, a sixteenth of the error. For
$integral_0^pi sin x thin d x = 2$, Simpson with 10 intervals misses by $1.1
times 10^(-4)$, and the trapezoid rule needs 100 intervals to miss by $1.6 times
10^(-4)$. On a cubic, the error in one half of each pair of intervals cancels
the error in the other half, so Simpson integrates any cubic with no error
beyond rounding.

Two things break it. The weights come in pairs, so an odd $n$ leaves one
interval without a partner and the sum is wrong with no warning. And a function
with a kink has no parabola that fits it. For $|x - 1 / pi|$ on $[0, 1]$,
Simpson's error no longer falls sixteen times per doubling. It falls by anything
from 1.2 to 13, and at 160 intervals Simpson misses by $9.5 times 10^(-6)$ where
the trapezoid rule misses by $2.6 times 10^(-6)$. A higher order pays only where
the function is smooth.

```exercise
trapezoid
simpson
```
