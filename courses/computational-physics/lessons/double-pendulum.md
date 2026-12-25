# The double pendulum

The last lesson measured chaos with one number. Here we build a system you can
hold in your hand, two rods on two hinges, and measure it the same way. You need
RK4 and the renormalised gap from the Lyapunov lesson.

## The equations

Take two rods of length $1$ and two bobs of mass $1$. Let $theta_1$ be the angle
of the inner rod from straight down, and $theta_2$ the angle of the outer rod
from straight down. Write $d = theta_1 - theta_2$ and $omega_i = dot(theta)_i$.
The Lagrangian gives

$$
dot(omega)_1 = (-g (3 sin theta_1 + sin (theta_1 - 2 theta_2)) - 2 sin d (omega_2^2 + omega_1^2 cos d)) / (3 - cos 2 d)
$$

$$
dot(omega)_2 = (2 sin d (2 omega_1^2 + 2 g cos theta_1 + omega_2^2 cos d)) / (3 - cos 2 d)
$$

The energy is

$$
E = omega_1^2 + 1 / 2 thin omega_2^2 + omega_1 omega_2 cos d - g (2 cos theta_1 + cos theta_2)
$$

The state is four numbers, so RK4 from the first lessons works unchanged.

## Energy as a check

Both arms start at the same angle and at rest. We run $100$ s with $Delta t =
0.01$ and record the largest drift of $E$.

```python playground
import math

G = 9.81


def accelerations(th1, th2, w1, w2):
    d = th1 - th2
    denom = 3 - math.cos(2 * d)
    a1 = (
        -G * (3 * math.sin(th1) + math.sin(th1 - 2 * th2))
        - 2 * math.sin(d) * (w2 * w2 + w1 * w1 * math.cos(d))
    ) / denom
    a2 = (2 * math.sin(d) * (2 * w1 * w1 + 2 * G * math.cos(th1) + w2 * w2 * math.cos(d))) / denom
    return a1, a2


def rhs(s):
    th1, th2, w1, w2 = s
    a1, a2 = accelerations(th1, th2, w1, w2)
    return [w1, w2, a1, a2]


def shifted(y, k, h):
    return [a + h * b for a, b in zip(y, k)]


def rk4(s, dt):
    k1 = rhs(s)
    k2 = rhs(shifted(s, k1, 0.5 * dt))
    k3 = rhs(shifted(s, k2, 0.5 * dt))
    k4 = rhs(shifted(s, k3, dt))
    return [a + dt / 6 * (b + 2 * c + 2 * d + e) for a, b, c, d, e in zip(s, k1, k2, k3, k4)]


def energy(s):
    th1, th2, w1, w2 = s
    kinetic = w1 * w1 + 0.5 * w2 * w2 + w1 * w2 * math.cos(th1 - th2)
    return kinetic - G * (2 * math.cos(th1) + math.cos(th2))


for angle in (0.3, 1.5, 2.5):
    s = [angle, angle, 0.0, 0.0]
    e0 = energy(s)
    worst = 0.0
    for _ in range(10000):
        s = rk4(s, 0.01)
        worst = max(worst, abs(energy(s) - e0))
    print(f"theta0 = {angle}  largest energy error over 100 s: {worst:.1e}")
```

```text
theta0 = 0.3  largest energy error over 100 s: 2.0e-07
theta0 = 1.5  largest energy error over 100 s: 4.0e-03
theta0 = 2.5  largest energy error over 100 s: 3.2e-02
```

The drift grows with the start angle, from $10^(-7)$ to $10^(-2)$. A swing that
reaches the bottom and turns the arms over asks more of the integrator than a
small swing does. A drift of $10^(-2)$ is acceptable for a flip time in seconds.
It would not be for a long orbit.

## When does the outer arm flip?

For a small start the arms swing and never turn over. For a large one the outer
arm goes past straight up. We record $theta_2$ for $30$ s and ask when it first
does so. The test is a function of its own.

```exercise
flip-time
```

### Before you run it, guess

We start both arms at the same angle $theta_0$, at rest, and raise $theta_0$
from $0.5$ to $3.0$ rad. What happens to the time of the first flip?

1. It falls steadily, since a higher start has more energy.
2. It is none for small angles, then jumps around with no pattern.
3. It is the same for all angles above the threshold.

<details data-answer="2">
<summary>Result</summary>

The second. At $0.5$ and $1.0$ rad the outer arm does not flip in $30$ s. From
$1.5$ rad up, the time is $10.2$, $4.8$, $6.6$, $2.9$, $2.6$, $7.0$, $0.6$ s.
More energy does not give a sooner flip: $2.2$ rad takes longer than $2.0$ rad,
and $2.8$ takes longer than $2.6$. One number at a time cannot be read as a
trend.

</details>

```python playground
import math

G = 9.81


def accelerations(th1, th2, w1, w2):
    d = th1 - th2
    denom = 3 - math.cos(2 * d)
    a1 = (
        -G * (3 * math.sin(th1) + math.sin(th1 - 2 * th2))
        - 2 * math.sin(d) * (w2 * w2 + w1 * w1 * math.cos(d))
    ) / denom
    a2 = (2 * math.sin(d) * (2 * w1 * w1 + 2 * G * math.cos(th1) + w2 * w2 * math.cos(d))) / denom
    return a1, a2


def rhs(s):
    th1, th2, w1, w2 = s
    a1, a2 = accelerations(th1, th2, w1, w2)
    return [w1, w2, a1, a2]


def shifted(y, k, h):
    return [a + h * b for a, b in zip(y, k)]


def rk4(s, dt):
    k1 = rhs(s)
    k2 = rhs(shifted(s, k1, 0.5 * dt))
    k3 = rhs(shifted(s, k2, 0.5 * dt))
    k4 = rhs(shifted(s, k3, dt))
    return [a + dt / 6 * (b + 2 * c + 2 * d + e) for a, b, c, d, e in zip(s, k1, k2, k3, k4)]


def energy(s):
    th1, th2, w1, w2 = s
    kinetic = w1 * w1 + 0.5 * w2 * w2 + w1 * w2 * math.cos(th1 - th2)
    return kinetic - G * (2 * math.cos(th1) + math.cos(th2))


def flip_time(times, angles):
    for t, angle in zip(times, angles):
        if abs(angle) > math.pi:
            return t
    return None


def record(angle, dt=0.002, limit=30.0):
    s = [angle, angle, 0.0, 0.0]
    times, angles = [], []
    for step in range(1, int(limit / dt) + 1):
        s = rk4(s, dt)
        times.append(step * dt)
        angles.append(s[1])
    return times, angles


for angle in (0.5, 1.0, 1.5, 2.0, 2.2, 2.4, 2.6, 2.8, 3.0):
    t = flip_time(*record(angle))
    print(f"theta0 = {angle}  first flip: {'none in 30 s' if t is None else f'{t:.1f} s'}")
```

```text
theta0 = 0.5  first flip: none in 30 s
theta0 = 1.0  first flip: none in 30 s
theta0 = 1.5  first flip: 10.2 s
theta0 = 2.0  first flip: 4.8 s
theta0 = 2.2  first flip: 6.6 s
theta0 = 2.4  first flip: 2.9 s
theta0 = 2.6  first flip: 2.6 s
theta0 = 2.8  first flip: 7.0 s
theta0 = 3.0  first flip: 0.6 s
```

## The exponent

The table suggests the motion is sensitive to its start. We measure it with the
renormalised gap. The second copy differs by $10^(-8)$ in $theta_1$. We use
$Delta t = 0.005$, pull back every 10 steps, and run for $200$ s.

```python playground
import math

G = 9.81


def accelerations(th1, th2, w1, w2):
    d = th1 - th2
    denom = 3 - math.cos(2 * d)
    a1 = (
        -G * (3 * math.sin(th1) + math.sin(th1 - 2 * th2))
        - 2 * math.sin(d) * (w2 * w2 + w1 * w1 * math.cos(d))
    ) / denom
    a2 = (2 * math.sin(d) * (2 * w1 * w1 + 2 * G * math.cos(th1) + w2 * w2 * math.cos(d))) / denom
    return a1, a2


def rhs(s):
    th1, th2, w1, w2 = s
    a1, a2 = accelerations(th1, th2, w1, w2)
    return [w1, w2, a1, a2]


def shifted(y, k, h):
    return [a + h * b for a, b in zip(y, k)]


def rk4(s, dt):
    k1 = rhs(s)
    k2 = rhs(shifted(s, k1, 0.5 * dt))
    k3 = rhs(shifted(s, k2, 0.5 * dt))
    k4 = rhs(shifted(s, k3, dt))
    return [a + dt / 6 * (b + 2 * c + 2 * d + e) for a, b, c, d, e in zip(s, k1, k2, k3, k4)]


def energy(s):
    th1, th2, w1, w2 = s
    kinetic = w1 * w1 + 0.5 * w2 * w2 + w1 * w2 * math.cos(th1 - th2)
    return kinetic - G * (2 * math.cos(th1) + math.cos(th2))


def renormalise(a, b, d0):
    d = math.dist(a, b)
    return [p + (q - p) * d0 / d for p, q in zip(a, b)], math.log(d / d0)


def lyapunov(angle, dt=0.005, steps=40000, d0=1e-8, every=10):
    a = [angle, angle, 0.0, 0.0]
    b = [angle + d0, angle, 0.0, 0.0]
    total = 0.0
    for step in range(1, steps + 1):
        a = rk4(a, dt)
        b = rk4(b, dt)
        if step % every == 0:
            b, growth = renormalise(a, b, d0)
            total += growth
    return total / (steps * dt)


for angle in (0.3, 1.0, 2.0, 2.4, 3.0):
    print(f"theta0 = {angle}  lambda = {lyapunov(angle):.2f}")
```

```text
theta0 = 0.3  lambda = 0.02
theta0 = 1.0  lambda = 0.02
theta0 = 2.0  lambda = 1.33
theta0 = 2.4  lambda = 1.39
theta0 = 3.0  lambda = 1.16
```

For $theta_0 = 0.3$ and $1.0$, the exponent is $0.02$, which is zero up to the
length of the run. The motion is regular, and a neighbour drifts away only
slowly. For $theta_0 = 2.0$ and above the exponent is $1.2$ to $1.4$, larger
than the Lorenz value of $0.9$. A gap grows by a factor $e$ in under a second.

**Calculate.** With $lambda = 1.3$, how many seconds does it take for a gap of
$10^(-8)$ to reach order one?

<details data-kind="number" data-answer="14" data-rel=".05">
<summary>Answer</summary>

$ln(10^8) / 1.3 = 18.4 / 1.3 approx 14$ s. A pendulum you set swinging and watch
for a quarter of a minute has lost all eight digits you gave it.

</details>

## What the tables show

- The energy drift of RK4 depends on the start. A calm swing keeps $E$ to
  $10^(-7)$. A wild one loses $10^(-2)$ in $100$ s.
- The first flip time is not monotonic in the start angle. Nearby starts can
  flip at very different times.
- $lambda approx 0$ for small swings and $1.2$ to $1.4$ for large ones. The same
  system is regular or chaotic depending on how hard you start it.

Next, we measure the shape the chaos leaves behind.
