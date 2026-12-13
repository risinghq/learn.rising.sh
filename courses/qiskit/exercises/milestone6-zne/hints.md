# Hints

1. An exponential becomes linear when you take logarithms, and folding only
   amplifies the noise if it survives the transpiler.
2. In `fold`, repeat `k` times: barrier, `qc.inverse()`, barrier, `qc`. In
   `extrapolate`, use a degree 1 `np.polyfit`.
3. The shapes are `out.compose(___, inplace=True)` after each `out.barrier()`
   and `np.polyfit(factors, np.log(___), 1)`.
