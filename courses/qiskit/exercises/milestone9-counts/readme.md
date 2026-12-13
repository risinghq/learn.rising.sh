# Milestone 9: magnetization from counts

Complete `magnetization(counts, n)`. The function
`magnetization_from_counts(n, J, h, dt, steps, shots)` already measures the
chain with the client-side `Sampler` on `FakeManilaV2` and hands you the counts.
Turn the bitstrings and their frequencies into ⟨M⟩ = (1/n) Σᵢ ⟨Zᵢ⟩, where `0`
contributes `+1` and `1` contributes `-1`. The trap: normalize by the shots in
the counts and by the `n` spins.
