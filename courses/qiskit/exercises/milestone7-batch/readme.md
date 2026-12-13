# Milestone 7: the batch of jobs

Fix `run_batch(n, J, h, dt, steps)`. Inside a `Batch` on `FakeBelemV2`, submit
one `Estimator` job for each number of steps from 1 to `steps`, and return the
⟨M⟩ of each, with noise. Today it submits only the first step.
