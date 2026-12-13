# Choose the execution mode

Write `choose_mode(n_jobs, inputs_ready, iterative, qpu_minutes, plan)`. It
returns `(mode, merge)`. Use `job` for a single job. Use `session` for iterative
workloads or late inputs, except on the `open` plan. Use `batch` in every other
case. `merge` is `True` for several jobs that each take under one minute.
