# Milestone 5: the QPU usage

Fix `estimate_usage(n, J, h, dt, steps, shots)`. It transpiles the circuits with
1 to `steps` steps for `FakeManilaV2`, schedules each one and estimates the QPU
seconds. Today it counts only the duration of each circuit per shot.
