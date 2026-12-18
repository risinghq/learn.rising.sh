# Hints

1. With `G` groups, each group gets `shots / G` shots.
2. The estimate adds up the groups, so its variance is the sum of each group's
   variance divided by the shots of that group.
3. Compare `bias**2 + variance` for every cut; the square root does not change
   which one is smallest.
