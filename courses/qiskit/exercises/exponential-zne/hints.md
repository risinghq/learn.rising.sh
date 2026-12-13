# Hints

1. An exponential is a line in the logarithm: $\ln E = \ln E_0 - \gamma c$.
2. Change what `np.polyfit` fits and what the function returns.
3. `coef = np.polyfit(factors, ___, 1)` and `return float(___(coef[1]))`, with
   the inverse function of the logarithm.
