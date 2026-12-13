# Milestone 4: the noisy curve

`noisy_curve(n, J, h, dt, steps, p)` measures ⟨M⟩ with Aer's `EstimatorV2` after
0, 1, …, `steps` Trotter steps. Complete the noise model: a two-qubit
depolarizing error, with probability `p`, on every `cx`.
