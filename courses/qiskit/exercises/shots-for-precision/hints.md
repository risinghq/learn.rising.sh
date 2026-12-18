# Hints

1. Solve $sqrt(1 - v^2) / sqrt(N) <= p$ for $N$: $N >= (1 - v^2) / p^2$.
2. Shots are whole, so round up with `math.ceil`. Rounding down leaves the error
   above the target.
3. Every value needs its own count; the run needs the largest of them, and at
   least one shot.
