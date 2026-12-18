# Hints

1. Divide each residual by its own `sigma` before you square it.
2. A scalar `sigma` works with broadcasting. You need no special case.
3. The degrees of freedom are the data points minus the fitted parameters.
4. A perfect fit with correct errors gives a value near 1, not 0.
