# ZNE with an exponential

With depolarizing noise each gate multiplies the value by $( 1 - lambda )$, so
the points follow an exponential $E ( c ) = E_0 thin e^(- gamma c)$ and not a
line. `extrapolate_exp(factors, values)` must return $E_0$, but it fits a line.
Fix it: with the GHZ points the error must drop below $10^(- 3)$.
