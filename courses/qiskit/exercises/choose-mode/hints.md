# Hints

1. Decide the mode first: a single job is always `job`.
2. The `open` plan does not allow sessions. The other plans use `session` if the
   workload is iterative or its inputs are incomplete.
3. The condition to merge is `n_jobs > 1 and qpu_minutes < 1`.
