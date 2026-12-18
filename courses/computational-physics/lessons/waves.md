# Waves on a string

Pluck a guitar string and a bump runs along it, bounces off the end and comes
back upside down. The wave equation is the oldest in physics, and it needs one
more thing than the heat equation: the shape of the string and how fast each
point is moving. This lesson steps it forward and meets the stability limit for
the third time in a new form.

You need the heat lesson. The same difference trick works again, and so does the
same kind of failure.

## Two derivatives in time

A string with tension and mass has displacement $u(x, t)$ that obeys

$$
(partial^2 u) / (partial t^2) = c^2 (partial^2 u) / (partial x^2)
$$

where $c$ is the speed of the wave. Put a central difference on both
derivatives. Solving for the newest value gives the leapfrog scheme:

$$
u_(i,t+1) = 2 u_(i,t) - u_(i,t-1) + C^2 (u_(i+1,t) - 2 u_(i,t) + u_(i-1,t))
$$

with the Courant number

$$
C = (c Delta t) / (Delta x)
$$

The new value needs the two before it. That is the price of a second derivative
in time. It is also why one starting shape is not enough.

## Starting a two-step rule

At $t = 0$ you know the shape. You know the string is at rest. But the rule
needs a value at $t = -1$ too. A string at rest has zero velocity, and a central
difference in time turns that into $u_(i,-1) = u_(i,1)$. Put that into the rule
and solve for the first step:

$$
u_(i,1) = u_(i,0) + C^2/2 (u_(i+1,0) - 2 u_(i,0) + u_(i-1,0))
$$

Half the correction of a normal step. If you use the full step by mistake, the
string starts with a kick.

```python playground
def pluck(steps, courant, points=21):
    mid = (points - 1) / 2
    start = [min(i, points - 1 - i) / mid for i in range(points)]
    c2 = courant**2
    previous = start
    current = start[:]
    for i in range(1, points - 1):
        current[i] = start[i] + c2 / 2 * (start[i + 1] - 2 * start[i] + start[i - 1])
    if steps == 0:
        return start
    for _ in range(steps - 1):
        new = current[:]
        for i in range(1, points - 1):
            new[i] = (
                2 * current[i]
                - previous[i]
                + c2 * (current[i + 1] - 2 * current[i] + current[i - 1])
            )
        previous, current = current, new
    return current


for courant in [0.5, 1.0, 1.1]:
    string = pluck(60, courant)
    print(
        f"Courant {courant}: largest displacement after 60 steps {max(abs(u) for u in string):.3g}"
    )
back = pluck(40, 1.0)
start = pluck(0, 1.0)
print(
    "after 40 steps at Courant 1, largest difference from the start:",
    round(max(abs(a - b) for a, b in zip(back, start)), 10),
)
```

```text
Courant 0.5: largest displacement after 60 steps 0.0362
Courant 1.0: largest displacement after 60 steps 1
Courant 1.1: largest displacement after 60 steps 1.34e+20
after 40 steps at Courant 1, largest difference from the start: 0.0
```

At $C = 1$ the wave goes to the end and back in 40 steps and the string is
exactly where it started. The difference is zero to ten places. At $C = 0.5$ the
displacement after 60 steps is 0.036, because the bump has split in two, hit the
walls and is mid-way back. At $C = 1.1$ the numbers reach $10^20$.

## The Courant limit

A wave moves $c Delta t$ in one step. The scheme links each point only to its
two neighbours, which are $Delta x$ away. If the wave moves further than that in
one step, the scheme cannot see where it came from. The condition is

$$
C = (c Delta t) / (Delta x) <= 1
$$

This is the Courant-Friedrichs-Lewy condition. It matches the heat story:
information must not outrun the grid. At exactly $C = 1$ the discrete scheme
copies the exact solution, which is a lucky accident of this equation and does
not hold for other equations.

Slide $C$ past 1 and watch the string break up.

```figure
string-courant
```

At small $C$ the wave picks up a slight ripple behind it. The scheme still
works, it just disperses short waves at the wrong speed. $C = 1$ gives the
cleanest result.

## Your turn

Calculate. A string with 5 points holds the shape $[0, 1, 2, 1, 0]$ at rest. For
$C = 1$, what is the middle point after the first step?

<details>
<summary>Answer</summary>

The curvature is $1 - 4 + 1 = -2$. Half of $C^2$ times it is $-1$. The middle
point goes from 2 to 1.

</details>

Write the whole pluck, from the half step to the loop.

```exercise
pluck
```

## To think about

- A wave on the grid moves one point per step at $C = 1$. What does the first
  step look like with a kick instead of a half step?
- The heat limit asked for $Delta t$ to fall as $Delta x^2$. This limit asks for
  $Delta t$ to fall as $Delta x$. Which is cheaper at high resolution?
- Both ends are fixed. A free end gives a wave that returns right side up. How
  would you write a free end?

## Summary

- The wave equation has two time derivatives. The leapfrog scheme steps from two
  earlier rows.
- The first step uses half the correction, because the string starts at rest.
- The Courant number $C = c Delta t / Delta x$ must stay at or below 1.
- At $C = 1$ this scheme is exact for the wave equation.
- Above 1 the error grows by a fixed factor every step.

## To go further

Landau, Páez and Bordeianu, chapter 21, solve the string with the normal-mode
series, add friction, a hanging catenary with variable tension, and a vibrating
membrane in two dimensions.
