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
fix-aliasing
```
