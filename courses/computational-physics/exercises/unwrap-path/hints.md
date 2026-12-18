# Hints

1. `np.diff(frames, axis=0)` gives the step between each pair of frames.
2. `d -= L * np.round(d / L)` applies the minimum image to every step.
3. Add the running sum of the steps to the first frame.
