# Absorb layers into the observable

Complete `trim(n, J, h, dt, steps, k)`: it cuts the chain into layers and takes
the last `k` into the observable with `backpropagate`. It returns the circuit
that remains and the new observable, which give the same ⟨M⟩. `absorb` uses
`trim` to find the first `k` that leaves at most 100 terms and cuts the
transpiled depth to 75 % or less. The catch: the short circuit also carries the
layers that `backpropagate` could not absorb.
