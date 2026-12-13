# Jobs after reaching the limit

Write `after_reaching(jobs, is_limit)`. Return one dictionary with `id`, `state`
and `priority` for each job, in the same order.

- A running job stays `running` with priority `normal`.
- A pending job becomes `waiting for time` with priority `normal` if there is a
  limit.
- A pending job becomes `queued` with priority `low` if there is only an
  allocation.
- No job is ever cancelled.
