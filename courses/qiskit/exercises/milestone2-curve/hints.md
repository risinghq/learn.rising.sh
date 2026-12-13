# Hints

1. The curve includes the initial instant, so it has `K + 1` values.
2. At each instant, build the circuit of `k` steps and compute the expectation
   value of the magnetization in its state.
3. The form is `float(Statevector(___).expectation_value(___).real)` inside a
   `for k in range(___)`.
