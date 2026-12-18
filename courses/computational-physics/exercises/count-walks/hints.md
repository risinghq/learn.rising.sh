# Hints

1. Grow the walk one site at a time with a recursive helper. Keep the visited
   sites in a set.
2. A step is allowed when its target is not in the set. Add the site before you
   recurse and remove it after.
3. A walk of 0 steps counts once.
4. For n = 4 the answer is 100. If you get 108, you only forbid an immediate
   reversal and let the walk cross itself later.
