# Projectile with drag

Throw a ball and school physics gives you a parabola. The best angle is 45
degrees and the range is $v_0^2 sin ( 2 theta ) / g$. Air takes energy out, and
the formula has no way to say how much. This lesson adds drag and lets the
computer answer.

You need RK4 from its lesson. The state now has four numbers.

## The system

The ball has a position $(x, y)$ and a velocity $(v_x, v_y)$. Gravity pulls
down. Drag pushes against the velocity. For a ball at speed, drag grows with the
square of the speed:

$$
dot(v)_x = - c thin | v | thin v_x , quad dot(v)_y = - g - c thin | v | thin v_y
$$

Here $| v |$ is the speed, $sqrt(v_x^2 + v_y^2)$. The number $c$ is the drag per
unit mass. At $c = 0$ the equations give the parabola.

The flight ends when the ball comes back to $y = 0$. A step lands somewhere
below the ground, so the code finds where the last step crossed it and takes the
point on the line between the two ends. The step is short, so the error of that
line is small.

```python playground
import math


def rk4_step(f, t, y, dt):
    def shifted(y, k, h):
        return [a + h * b for a, b in zip(y, k)]

    k1 = f(t, y)
    k2 = f(t + dt / 2, shifted(y, k1, dt / 2))
    k3 = f(t + dt / 2, shifted(y, k2, dt / 2))
    k4 = f(t + dt, shifted(y, k3, dt))
    return [a + dt / 6 * (p + 2 * q + 2 * r + s) for a, p, q, r, s in zip(y, k1, k2, k3, k4)]


G = 9.8


def flight(angle, c, v0=10.0, dt=0.01):
    def f(t, s):
        x, y, vx, vy = s
        speed = math.hypot(vx, vy)
        return [vx, vy, -c * speed * vx, -G - c * speed * vy]

    a = math.radians(angle)
    s = [0.0, 0.0, v0 * math.cos(a), v0 * math.sin(a)]
    t = 0.0
    while True:
        new = rk4_step(f, t, s, dt)
        if new[1] < 0:
            frac = s[1] / (s[1] - new[1])
            return s[0] + frac * (new[0] - s[0])
        s, t = new, t + dt


print("angle  no drag  with drag  formula")
for angle in (15, 30, 45, 60, 75):
    plain = flight(angle, 0.0)
    drag = flight(angle, 0.05)
    exact = 10.0**2 * math.sin(2 * math.radians(angle)) / G
    print(f"{angle:5d}  {plain:7.2f}  {drag:9.2f}  {exact:7.2f}")
```

```text
angle  no drag  with drag  formula
   15     5.10       4.38     5.10
   30     8.84       6.83     8.84
   45    10.20       7.43    10.20
   60     8.84       6.31     8.84
   75     5.10       3.68     5.10
```

With $c = 0$ the code matches the formula to the digit shown, so the landing
step is not the weak point. With drag the ball falls short at every angle. The
loss is larger for the steep throws, since they spend more time in the air at
speed.

## Where is the best angle

Drag takes the most from a throw that stays fast for long. That is the steep
throw, so the best angle moves down. The loop below tries every whole angle for
six values of $c$.

```python
print("   c  best angle  range")
for c in (0.0, 0.01, 0.02, 0.05, 0.1, 0.2):
    best = max(range(1, 90), key=lambda a: flight(a, c))
    print(f"{c:4.2f}  {best:9d}  {flight(best, c):5.2f}")
```

```text
   c  best angle  range
0.00         45  10.20
0.01         44   9.46
0.02         44   8.84
0.05         43   7.45
0.10         41   6.01
0.20         39   4.46
```

Even a mild drag costs 10 percent of the range at $c = 0.02$ and moves the best
angle by a degree. The best angle is the quantity a formula cannot give here,
and it is the one a gunner, a golfer or a javelin thrower wants.

## Move it

The slider sets the angle. The dashed curve is the parabola of the formula. The
solid curve has drag $c = 0.05$. Find the angle where the solid curve goes
farthest, and compare it with 45.

```figure
projectile
```

The two curves share their start and their first moments. They part as the ball
speeds up on the way down, where drag is the strongest, so the descent is
steeper than the climb.

**Calculate.** At $theta = 45$ with $c = 0$, the range is $v_0^2 / g$. What is
it for $v_0 = 10$?

<details data-kind="number" data-answer="10.20" data-rel=".01">
<summary>Answer</summary>

$100 / 9.8 = 10.20$. It is the first row of the table at 45 degrees.

</details>

## Practice

```exercise
landing-range
best-angle
```

## To think about

- Why does the range at 15 and 75 degrees match with no drag, and not with drag?
- Drag grows as the square of the speed. What changes in the code if it grows
  linearly, $- c thin v_x$?
- The landing line uses two points. How would you find the landing with a
  smaller step, and does the table change in the third digit?

## Summary

- Drag turns the throw into a four-number system, and RK4 steps it like any
  other.
- Landing is found by cutting the last step at the ground.
- With no drag the code matches the formula. With drag the range falls and the
  best angle moves below 45 degrees.
- A question like "which angle is best" is a scan over runs of the code.

## To go further

Landau, Páez and Bordeianu treat projectile motion with drag in section 9.6 of
their chapter on differential equation applications. Their version also asks how
the drag law changes the shape of the path.
