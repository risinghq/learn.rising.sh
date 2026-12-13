# Migrate to the client-side Estimator

Migrate `measure(n, J, h, dt, steps)`. It measures ⟨M⟩ after 1, …, `steps`
Trotter steps on `FakeManilaV2`, with noise. Fix the `Estimator` import so it
uses the client-side implementation from `qiskit_ibm_runtime`. The rest of the
code does not change.
