# Hints

1. The state is `[x, y, vx, vy]`. Its slope is `[vx, vy, ax, ay]`.
2. The speed is `math.hypot(vx, vy)`. Both accelerations use it.
3. A step can end below the ground. Do not return its `x`. The fraction of the
   step spent above ground is `y / (y - new_y)`, with `y` taken before the step.
4. The answer is `x + fraction * (new_x - x)`.
