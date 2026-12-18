# Hints

1. Weight $w_i$ is the extrapolated value when point $i$ measures 1 and every
   other point measures 0.
2. `np.eye(len(factors))` holds those unit measurements, one per row. Fit each
   row with `np.polyfit(factors, row, degree)` and keep the value at factor 0,
   the last coefficient.
3. The noises of the points are independent, so their variances add:
   `np.sqrt(np.sum(w ** 2))`.
