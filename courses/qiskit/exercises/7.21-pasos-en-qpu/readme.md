# Pasos en la QPU

Escribe `pasos_en_qpu(t_steps, plan)`: el plan
`{'n_steps': k, 'ansatz_steps': m}` devuelve `m + t_steps - k`, y lanza
`ValueError` si `k` es mayor que `t_steps`.
