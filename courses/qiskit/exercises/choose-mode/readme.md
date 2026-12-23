# Choose the execution mode

Write `choose_mode(n_jobs, inputs_ready, iterative, qpu_minutes, plan)`. It
returns `(mode, merge)`. Use `job` for a single job. Use `session` for iterative
workloads or late inputs. The `open` plan has no sessions, so there those
workloads send one `job` at a time. Use `batch` in every other case. `merge` is
`True` for several jobs that each take under one minute.
