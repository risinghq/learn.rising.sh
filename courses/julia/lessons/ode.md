# Differential equations in a few lines

A solver is a function that takes a state and returns the next one. In Julia the
same function serves a number and a vector, because broadcasting handles both.
This lesson writes Euler and Runge–Kutta that way, and then meets the bug that
the vector case invites.

## One step for any state

The step takes the slope `f`, the state `y` and a step size. Dotted operators
mean `y` can be a number or an array:

```julia
function euler(f, y, dt)
    return y .+ dt .* f(y)
end
function rk4(f, y, dt)
    k1 = f(y)
    k2 = f(y .+ dt / 2 .* k1)
    k3 = f(y .+ dt / 2 .* k2)
    k4 = f(y .+ dt .* k3)
    return y .+ dt / 6 .* (k1 .+ 2 .* k2 .+ 2 .* k3 .+ k4)
end
decay(y) = -y
println(rk4(decay, 1.0, 0.1))
oscillator(y) = [y[2], -y[1]]
println(rk4(oscillator, [1.0, 0.0], 0.1))
```

```text
0.9048375
[0.9950041666666667, -0.09983333333333333]
```

The first line is the exact `e^(-0.1) = 0.904837418...` to seven digits. The
second is the oscillator `x'' = −x` after a step of 0.1, written as the pair
`(x, v)`.

## Order shows in the error

Euler's error shrinks in proportion to `dt`, RK4's with `dt⁴`. Halve the step
and Euler's error halves, while RK4's falls by 16:

```julia
function final(step, f, y0, dt, T)
    y = y0
    for _ in 1:round(Int, T / dt)
        y = step(f, y, dt)
    end
    return y
end
for dt in (0.1, 0.05, 0.025)
    e1 = abs(final(euler, decay, 1.0, dt, 1.0) - exp(-1))
    e4 = abs(final(rk4, decay, 1.0, dt, 1.0) - exp(-1))
    println("dt = ", dt, "  euler ", round(e1; sigdigits = 3), "  rk4 ", round(e4; sigdigits = 3))
end
```

```text
dt = 0.1  euler 0.0192  rk4 3.33e-7
dt = 0.05  euler 0.00939  rk4 2.0e-8
dt = 0.025  euler 0.00465  rk4 1.22e-9
```

To gain three digits of accuracy, Euler needs a thousand times more steps. RK4
needs six times more.

## When a smaller step is the only way through

Order tells you how the error shrinks once the step is small enough. It does not
say what small enough is. Take `y' = −50y`. The exact answer decays to
`e^(−50) ≈ 2·10⁻²²` by `t = 1`, and a step of 0.1 looks fine for a curve that
dull.

Guess first. Euler takes ten steps of 0.1 from `y = 1`. What does it give at
`t = 1`?

1. Almost 0, like the exact answer.
2. About 0.5.
3. About a million.

<details data-answer="3">
<summary>Result</summary>

About a million. Each step multiplies `y` by `1 − 50 · 0.1 = −4`, and ten steps
give `(−4)¹⁰ = 1,048,576`.

</details>

```julia
stiff(y) = -50 .* y
println(final(euler, stiff, 1.0, 0.1, 1.0))
println(round(final(rk4, stiff, 1.0, 0.1, 1.0); sigdigits = 3))
```

```text
1.048576e6
2.34e11
```

Both methods explode. Each Euler step multiplies `y` by `1 − 50·dt`, which is
`−4` at `dt = 0.1`, and ten steps give `4¹⁰`. The error does not shrink with
order here; the method has left the range where it is stable. Moving the slider
shows where that range ends.

```figure
stiff-steps
```

The product `λ·dt` decides it. Euler is stable while `λ·dt < 2`, and RK4 while
`λ·dt < 2.79`. Below that edge both decay to zero as the true solution does, and
past it both blow up:

| dt   | λ·dt | Euler at t = 1 | RK4 at t = 1 |
| ---- | ---- | -------------- | ------------ |
| 0.01 | 0.5  | 7.9e-31        | 2.0e-22      |
| 0.03 | 1.5  | −1.2e-10       | 2.6e-19      |
| 0.04 | 2.0  | −1.0           | 1.2e-12      |
| 0.05 | 2.5  | 3330           | 1.7e-4       |
| 0.1  | 5    | 1.0e6          | 2.3e11       |

At `λ·dt = 2` Euler multiplies by exactly −1 each step and never decays. One
step later it grows.

The fix is to take the slope at the end of the step instead of the start. For
this equation, `y_next = y − 50·dt·y_next` solves to `y / (1 + 50·dt)`, which
shrinks for every step size. That is backward Euler:

```julia
backward_decay(y, dt) = y / (1 + 50 * dt)
let y = 1.0
    for _ in 1:10
        y = backward_decay(y, 0.1)
    end
    println(round(y; sigdigits = 3))
end
```

```text
1.65e-8
```

The answer is far from `2·10⁻²²` in relative terms, but it decays, and a decayed
component is all the slow parts of a problem need from it.

Real problems mix speeds. This system has one mode that dies in a few
milliseconds and one that lives for seconds:

```julia
using LinearAlgebra
A = [-500.5 499.5; 499.5 -500.5]
println(round.(eigvals(A)))
```

```text
[-1000.0, -1.0]
```

The fast mode is gone after `t = 0.01`, yet it sets Euler's step for the whole
run: `dt < 2/1000`. That is what makes an equation stiff. Over `t = 1`, starting
from `[2, 0]`:

| dt     | steps | explicit Euler error | backward Euler error |
| ------ | ----- | -------------------- | -------------------- |
| 0.001  | 1000  | 0.05 %               | 0.05 %               |
| 0.002  | 500   | 272 %                | 0.1 %                |
| 0.0025 | 400   | 7·10⁷² %             | 0.13 %               |
| 0.01   | 100   | 7·10⁹⁷ %             | 0.5 %                |
| 0.1    | 10    | 2·10²² %             | 4.8 %                |

For a system, backward Euler solves `(I − dt·A) y_next = y` at each step. That
is a linear solve where Euler had a multiply, but the matrix is the same every
step, so it is factored once and each step costs two cheap triangular solves. A
hundred steps reach 0.5 % where Euler needed a thousand, and the error still
halves with the step. Stiff solvers in DifferentialEquations.jl such as `Rodas5`
and `QNDF` follow the same idea at higher order.

## Keeping the history

To plot a solution you keep every state. A fast-looking version overwrites one
array in place and pushes it each step:

```julia
function history_bad(step, f, y0, dt, n)
    y = copy(y0)
    states = [y]
    for _ in 1:n
        y .= step(f, y, dt)
        push!(states, y)
    end
    return states
end
bad = history_bad(rk4, oscillator, [1.0, 0.0], 0.5, 3)
println(bad[1] == bad[end])
println(bad[1])
```

```text
true
[0.07142556155169455, -0.9971297935203269]
```

The first state is not the start any more. `y .= ...` writes into the array that
`y` names, and `push!` stores that array, not its numbers. All four entries are
the same object. The fix is to let each step build a new array and bind `y` to
it with `=`:

```julia
function history(step, f, y0, dt, n)
    y = copy(y0)
    states = [y]
    for _ in 1:n
        y = step(f, y, dt)
        push!(states, y)
    end
    return states
end
good = history(rk4, oscillator, [1.0, 0.0], 0.5, 3)
println(good[1] == good[end])
println(round.(good[end]; digits = 4))
```

```text
false
[0.0714, -0.9971]
```

The `copy(y0)` at the start matters as well. Without it, the first state is the
caller's own array, and a later change to it rewrites the history. Fast-code
loops do mutate in place, but only when no one else holds the array.

```exercise
rk4
backward-euler
fix-aliasing
```
