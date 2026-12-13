# One job per shot count

With the `Sampler`, all the PUBs of a job must have the same number of shots.
The code that asks for 64 for one and 128 for another in the same `run` fails.
Fix it and keep both numbers: one job for each.
