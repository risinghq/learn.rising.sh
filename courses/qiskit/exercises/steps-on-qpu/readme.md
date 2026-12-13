# Steps on the QPU

Write `steps_on_qpu(t_steps, plan)`: the plan
`{'n_steps': k, 'ansatz_steps': m}` returns `m + t_steps - k`, and raises
`ValueError` if `k` is greater than `t_steps`.
