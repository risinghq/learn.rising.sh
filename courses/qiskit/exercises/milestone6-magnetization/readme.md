# Milestone 6: measure the magnetization

`measured_magnetization(n, J, h, dt, steps, shots)` already measures the Trotter
chain on a simulator with the noise of `FakeManilaV2`. Complete the end: turn
the counts into ⟨M⟩ = (1/n) Σᵢ ⟨Zᵢ⟩. The catch: qubit 0 is the rightmost bit of
each string.
