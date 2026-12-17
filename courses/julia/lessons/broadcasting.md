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

<details>
<summary>Result</summary>

It fails with `MethodError: no method matching ^(::StepRangeLen, ::Int64)`. For
arrays, `^` means the matrix power, and a range is not a square matrix. Julia
applies a function elementwise only where you write the dot, so the code says
which operation you meant.

</details>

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

```exercise
trapezoid
```
