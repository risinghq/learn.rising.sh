# Hints

1. If $\langle ZZ\rangle = f^d$, then $\ln\langle ZZ\rangle = d\,\ln f$: a line
   in $d$.
2. `np.polyfit` with degree 1 fits that line and returns the slope first. Fit
   the logarithm of the values, not the values.
3. The slope is $\ln f$, so undo the logarithm to get $f$. For `rate`, solve
   $f = e^{-2r}$ for $r$.
