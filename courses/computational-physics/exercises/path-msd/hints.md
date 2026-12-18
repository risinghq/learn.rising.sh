# Hints

1. `path[k:] - path[:-k]` holds every displacement over `k` frames.
2. Sum the squares over the last axis, then take the mean over the rest.
3. Lag 0 needs its own entry, since `path[:-0]` is empty.
