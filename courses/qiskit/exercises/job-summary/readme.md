# Job summary

Write `summary(job)`. It calls `status()` until `DONE` or `ERROR`, and returns a
dictionary with the states, `runtime_jobs()`, the lines of
`filtered_logs(include="iteration")` and `error_message()`.
