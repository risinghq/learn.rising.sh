# Hints

1. Test the signs with `f(lo) * f(mid) <= 0`. A product at most zero means a
   root is in `[lo, mid]`.
2. Check `f(a) * f(b) > 0` once, before the loop, and raise.
3. A root at an end gives a product of zero. That keeps the end inside the
   bracket, so the loop still ends there.
4. Loop `while hi - lo > tol`.
