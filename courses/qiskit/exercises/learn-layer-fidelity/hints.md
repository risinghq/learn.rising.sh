# Hints

1. If $\langle ZZ\rangle = f^d$, then $\ln\langle ZZ\rangle = d\,\ln f$: a line
   in $d$.
2. `np.polyfit(ds, np.log(values), 1)` returns the slope first, and the slope is
   $\ln f$.
3. `slope, _ = np.polyfit(ds, ___, 1)` and `return float(___(slope))`; for
   `rate`, solve $f = e^{-2r}$ for $r$.
