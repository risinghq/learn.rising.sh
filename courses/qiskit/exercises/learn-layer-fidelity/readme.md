# Learn the fidelity of a layer

Complete `learn_fidelity(ds, values)`. It receives the depths `ds` and the
measured $\langle ZZ\rangle$ values `values`, which follow $\langle
ZZ\rangle(d) = f^{\,d}$. It returns $f$ by fitting a line to $\ln\langle
ZZ\rangle$ using all the points. Then compute in `rate` the value of $r$ for the
single `XI` term that reproduces that $ZZ$ fidelity: $f = e^{-2r}$. For example,
with `ds = [1, 2]` and `values = [0.9, 0.81]` it returns `0.9`.
