# Reduced chi-squared

In `reduced_chi2.py`, write `reduced_chi2(y, model, sigma, n_params)`.

`y` holds the measurements and `model` holds the fitted values at the same
points. `sigma` is the uncertainty of each measurement: either one number for
all points or an array with one entry per point. `n_params` is the number of
parameters the model had free.

Return chi-squared divided by the degrees of freedom:

`chi2 = sum(((y - model) / sigma)**2)` and `dof = len(y) - n_params`.
