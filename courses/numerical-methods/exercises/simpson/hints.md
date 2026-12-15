# Hints

1. The points with an odd index get weight 4: `range(1, n, 2)`.
2. The inner points with an even index get weight 2: `range(2, n, 2)`.
3. The two end points get weight 1.
4. Check `n % 2` first.
