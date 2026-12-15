# Learn the fidelity of a layer

Complete `learn_fidelity(ds, values)`. It receives the depths `ds` and the
measured $chevron.l Z Z chevron.r$ values `values`, which follow $chevron.l Z Z
chevron.r ( d ) = f^(thin d)$. It returns $f$ by fitting a line to $ln chevron.l
Z Z chevron.r$ using all the points. Then compute in `rate` the value of $r$ for
the single `XI` term that reproduces that $Z Z$ fidelity: $f = e^(- 2 r)$. For
example, with `ds = [1, 2]` and `values = [0.9, 0.81]` it returns `0.9`.
