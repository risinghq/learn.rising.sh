# Hints

1. If $chevron.l Z Z chevron.r = f^d$, then $ln chevron.l Z Z chevron.r = d thin
   ln f$: a line in $d$.
2. `np.polyfit` with degree 1 fits that line and returns the slope first. Fit
   the logarithm of the values, not the values.
3. The slope is $ln f$, so undo the logarithm to get $f$. For `rate`, solve $f =
   e^(- 2 r)$ for $r$.
