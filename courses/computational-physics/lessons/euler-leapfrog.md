# Euler versus leapfrog: why the energy drifts

Two methods of almost the same cost integrate the same oscillator. One gains
energy at every step and the other does not. The cause fits in a one-line
calculation.

You need to know how to write a loop in Python and remember what the energy of a
spring is.

## The system

A mass hangs from a spring, with the mass and the spring constant both equal to
1:

$$
dot.double(x) = - x
$$

If you release it at rest from $x = 1$, the exact solution is $x ( t ) = cos ( t
)$, $v ( t ) = - sin ( t )$. What matters here is what does not change, the
energy:

$$
E = inline(1/2) v^2 + inline(1/2) x^2 = inline(1/2)
$$

Any simulation of this system should keep $E$ at 0.5.

## Euler's method

A computer does not solve the equation: it moves forward in steps of size $Delta
t$. Euler's method is the most direct. The position moves with the current
velocity and the velocity changes with the current acceleration:

$$
x_(n + 1) = x_n + v_n thin Delta t wide v_(n + 1) = v_n - x_n thin Delta t
$$

```python playground
dt = 0.1
x, v = 1.0, 0.0
for step in range(200):
    x, v = x + dt * v, v - dt * x
energy = 0.5 * (x**2 + v**2)
print(f"E = {energy:.3f}")
```

The double assignment matters: both expressions on the right use the old values
of `x` and `v`.

### Before you run it, guess

With $Delta t = 0.1$ and 200 steps, the clock reaches $t = 20$, about three
oscillations. The energy started at 0.5. What is it at the end? Pick one, then
run the code.

1. 0.5: a method that moves forward in time does not create energy.
2. A little less than 0.5.
3. Between 0.5 and 1.
4. More than 1.5.

<details data-answer="4">
<summary>Result</summary>

It prints `E = 3.658`, seven times the starting energy. No force pushes the
mass: the method makes that energy.

</details>

## Move it

The slider changes $Delta t$. The final time stays at 20. Watch two things: the
path in the position and velocity plane, where the exact motion is a circle, and
the energy over time.

```figure
step
```

Euler draws a spiral that opens up. With a smaller step it opens more slowly,
but it still opens.

## Why it grows

Put one Euler step into the energy:

$$
E_(n + 1) = inline(1/2) lr([( x + v thin Delta t )^2 + ( v - x thin Delta t )^2])
$$

When you expand the squares, the cross terms $plus.minus 2 x v thin Delta t$
cancel:

$$
E_(n + 1) = inline(1/2) ( x^2 + v^2 ) ( 1 + Delta t^2 ) = E_n thin ( 1 + Delta t^2 )
$$

At every step the energy is multiplied by the same number, greater than 1. So:

$$
E_n = E_0 thin ( 1 + Delta t^2 )^n
$$

It is not a rounding error or a badly chosen step. It is the method.

**Calculate.** With $Delta t = 0.1$, by what number is the energy multiplied
after 100 steps?

<details data-kind="number" data-answer="2.70" data-rel=".02">
<summary>Answer</summary>

$( 1 + 0.1^2 )^100 = 1.01^100 approx 2.70$. After 200 steps the factor is 7.32,
and $0.5 dot 7.32 = 3.66$, what the code printed.

</details>

**Think.** You halve $Delta t$ and simulate to the same final time. Does Euler's
energy stop growing, grow more slowly, or grow the same?

<details data-kind="written" data-id="euler-halve">
<summary>Answer</summary>

It grows more slowly, but it does not stop. With $n = t / Delta t$ steps,

$$
( 1 + Delta t^2 )^(t / Delta t) approx e^(thin t thin Delta t)
$$

Half the step halves the exponent: at $t = 20$ the energy drops from 3.7 to 1.4.
It costs twice the steps and the problem is still there.

- It grows more slowly, not the same.
- It does not stop: the factor $(1 + Delta t^2)^n$ still compounds.
- Half the step costs twice the steps for half the exponent.

</details>

## Leapfrog

Leapfrog costs almost the same and splits each step in three:

1. **kick**: half a velocity step, $v <- v + 1/2 thin a ( x ) thin Delta t$
2. **drift**: a whole position step, $x <- x + v thin Delta t$
3. **kick**: another half velocity step, with the acceleration at the new
   position

The acceleration of the third point is the one the next step starts with, so in
a real problem it is computed once per step, as in Euler.

```python playground
dt = 0.1
x, v = 1.0, 0.0
energies = []
for step in range(200):
    v -= 0.5 * dt * x
    x += dt * v
    v -= 0.5 * dt * x
    energies.append(0.5 * (x**2 + v**2))
print(f"lowest E = {min(energies):.4f}")
print(f"highest E = {max(energies):.4f}")
```

```text
lowest E = 0.4988
highest E = 0.5000
```

The energy no longer grows: it dips a little below 0.5 and comes back. In the
figure above, leapfrog traces almost the same circle as the exact solution, lap
after lap.

The reason is that leapfrog keeps a quantity very close to the energy exactly:

$$
tilde(E) = inline(1/2) v^2 + inline(1/2) lr((1 - (Delta t^2)/4)) x^2
$$

Its points lie on a barely flattened ellipse that closes on itself. That is why
$E$ cannot escape. You can check it by adding $tilde(E)$ to the loop above.

```exercise
leapfrog
fix-euler
```

**Calculate.** You shrink Euler's step to 0.001 and run a million steps. By what
factor has the energy grown?

<details data-kind="number" data-answer="2.72" data-rel=".02">
<summary>Answer</summary>

$(1 + 10^(-6))^(10^6) approx e = 2.72$. Each step is wrong by one part in a
million, always in the same direction, so a million of them nearly triple the
energy. Leapfrog's error with a step a hundred times larger swings back and
forth and stays under 0.3%.

</details>

## Summary

- Euler multiplies the oscillator's energy by $1 + Delta t^2$ at every step: it
  grows without end.
- Leapfrog alternates half a velocity step, a position step and half a velocity
  step.
- Its energy oscillates a little, but it does not escape.
- You choose a method by what it keeps, not only by its accuracy over one step.

To go further on your own:

- Repeat the Euler experiment with $Delta t = 0.01$ and check that the energy at
  $t = 20$ matches $0.5 thin e^(0.01 dot 20)$.
- Change the oscillator to $a = - 4 x$ and find the energy that is kept.
