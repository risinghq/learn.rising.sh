# One RK4 step

Write `rk4_step(f, y, dt)` in `rk4.jl`. It advances `y' = f(y)` by one step of
the classic fourth-order Runge–Kutta method:

```text
k1 = f(y)
k2 = f(y + dt/2 · k1)
k3 = f(y + dt/2 · k2)
k4 = f(y + dt · k3)
y_next = y + dt/6 · (k1 + 2k2 + 2k3 + k4)
```

`y` is a number or a vector. The same code serves both, because broadcasting
works on each. Return a new value and leave `y` as it was.
