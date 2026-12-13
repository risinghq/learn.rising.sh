# Milestone 7: the usage guard

Complete `guard(n, J, h, dt, steps, shots, remaining_s, enabled)`. It transpiles
and schedules on `FakeFez` the circuits of 1 to `steps` steps, and returns
`(allowed, usage_s)`. Each circuit costs `ceil(2 + (duration + wait) · shots)`
seconds. The wait is the `reset` of qubit 0 plus the backend's
`default_rep_delay`. The catch: the submission is allowed only if the switch is
on and the usage fits in `remaining_s`.
