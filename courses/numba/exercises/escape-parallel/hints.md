# Hints

1. `@njit(parallel=True)` lets Numba split a loop, but only a loop written with
   `prange` in place of `range`. Import it with
   `from numba import njit, prange`.
2. Each row writes only its own entries of `result`, so the rows can run in any
   order on any thread.
3. Put `prange` on the outer loop over rows. Each thread then gets whole rows,
   which is enough work to pay for starting it.
