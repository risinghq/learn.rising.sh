# Milestone 5: the reference value

Write `magnetization_reference(n, J, h, dt, steps)`. It returns the ideal,
noiseless ⟨M⟩ after 0, 1, …, `steps` Trotter steps from `|0…0⟩`. Each step
applies `rzz(2·J·dt)` on every link and `rx(2·h·dt)` on every spin.
