# Hints

1. Let `R = u1 / u2`. Then `sin(k*r1 + delta) = R * sin(k*r2 + delta)`.
2. Expand both sines with the angle-sum formula and divide by `cos(delta)`.
3. With `A = k*r1` and `B = k*r2`:
   `tan(delta) = (R*sin(B) - sin(A)) / (cos(A) - R*cos(B))`.
4. Use `math.atan`, so the result lands in `(-pi/2, pi/2)`.
