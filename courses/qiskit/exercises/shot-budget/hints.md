# Hints

1. `math.ceil` rounds up. Round the shots of one basis first, then the shots of
   one variant.
2. At levels 1 and 2 a basis costs `32 * ceil(shots / 32)`.
3. Count how many times you pay for a basis: `bases` at level 0, `bases + 1` at
   level 1, `3 * bases + 1` at level 2.
