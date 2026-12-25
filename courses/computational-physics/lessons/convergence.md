# Convergence: how fast does a method improve?

You cannot tell whether a simulation is right by looking at it. You can tell how
fast its error shrinks when you shrink the step. That rate has a name, the
order, and it is the first number to know about any method.

You need Euler's method and leapfrog from the first lesson.

## The order of a method

Run the oscillator $dot.double(x) = - x$ from $x = 1$ at rest up to $t = 1$,
where the exact answer is $cos ( 1 )$. The error at the end depends on the step:

$$
"error" approx C thin Delta t^(thin p)
$$

$C$ depends on the problem. The exponent $p$ depends on the method. If you halve
the step, the error divides by $2^p$. So you can measure $p$ without knowing
$C$:

$$
p = log_2 ("error" ( Delta t ))/("error" ( Delta t / 2 ))
$$

### Before you measure, guess

Euler and leapfrog cost almost the same per step. You halve $Delta t$ for each.
By what factor does each error fall?

1. Euler by 2, leapfrog by 2.
2. Euler by 2, leapfrog by 4.
3. Euler by 4, leapfrog by 4.
4. Euler by 4, leapfrog by 16.

<details data-answer="2">
<summary>Result</summary>

The second. Euler is a first-order method ($p = 1$) and leapfrog a second-order
one ($p = 2$). The table below shows it.

</details>

## Measure it

```python playground
import math


def euler(dt):
    x, v = 1.0, 0.0
    for _ in range(round(1 / dt)):
        x, v = x + dt * v, v - dt * x
    return x


def leapfrog(dt):
    x, v = 1.0, 0.0
    for _ in range(round(1 / dt)):
        v -= 0.5 * dt * x
        x += dt * v
        v -= 0.5 * dt * x
    return x


exact = math.cos(1)
previous = {}
for dt in (0.1, 0.05, 0.025, 0.0125):
    row = f"dt = {dt:<7}"
    for name, method in (("euler", euler), ("leapfrog", leapfrog)):
        error = abs(method(dt) - exact)
        order = f"{math.log2(previous[name] / error):.2f}" if name in previous else "-"
        previous[name] = error
        row += f"  {name} {error:.2e} (p = {order})"
    print(row)
```

```text
dt = 0.1      euler 3.05e-02 (p = -)  leapfrog 3.51e-04 (p = -)
dt = 0.05     euler 1.44e-02 (p = 1.08)  leapfrog 8.77e-05 (p = 2.00)
dt = 0.025    euler 6.97e-03 (p = 1.04)  leapfrog 2.19e-05 (p = 2.00)
dt = 0.0125   euler 3.43e-03 (p = 1.02)  leapfrog 5.48e-06 (p = 2.00)
```

Euler's $p$ settles toward 1 and leapfrog's sits at 2. The order only shows up
for steps small enough: with a large $Delta t$ the higher terms of the error
still matter, and $p$ is off.

**Calculate.** Euler's error with $Delta t = 0.1$ is $3.05 times 10^(- 2)$. By
what factor must Euler's step shrink to reach leapfrog's error with $Delta t =
0.1$, $3.51 times 10^(- 4)$?

<details data-kind="number" data-answer="87" data-rel=".05">
<summary>Answer</summary>

The error is proportional to $Delta t$, so you need a step $3.05 times 10^(- 2)
/ 3.51 times 10^(- 4) approx 87$ times smaller: $Delta t approx 0.001$, with 87
times the steps. Leapfrog reaches that error with $Delta t = 0.1$, ten steps.

</details>

## What the order tells you

The order is a test you can run on your own code. If you wrote a second-order
method and `observed_order` gives 1, there is a bug, even if the plots look
fine. A wrong method often still gives a plausible curve. It rarely gives the
right exponent.

**Think.** Most problems have no exact solution, so people compare each run with
their own finest run. Yours gives a clean $p = 2$. What does that prove, and
what can still be wrong?

<details data-kind="written" data-id="right-order-wrong-answer">
<summary>Answer</summary>

It proves that the runs approach a single answer at the rate the method
promises. It does not prove that the answer is the right one. Type the wrong
spring constant and the runs converge just as neatly, to the motion of another
spring. So also run the code on a case with a known answer, or check a conserved
quantity.

- The step is implemented correctly for the equation you typed.
- The equation itself can still be wrong.
- A case with a known answer, or a conserved quantity, tests that.

</details>

```exercise
final-error
order
```

## Summary

- The error of a method shrinks like $Delta t^(thin p)$. $p$ is its order.
- Euler has $p = 1$, leapfrog $p = 2$.
- You measure $p$ from two runs: $log_2$ of the ratio of the errors at $Delta t$
  and $Delta t / 2$.
- A wrong order is a sign of a bug, even when the output looks right.

To go further on your own:

- Measure the order of the period from the pendulum lesson, against the value
  for $Delta t = 0.0001$ as the reference.
- Try $Delta t = 0.5$ and $Delta t = 1$. Where does the order measure stop
  meaning anything?
