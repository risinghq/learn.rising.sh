import math

from qiskit.transpiler import generate_preset_pass_manager


def estimate_usage(backend, qc, runs):
    pm = generate_preset_pass_manager(
        target=backend.target, optimization_level=0, scheduling_method="alap"
    )
    per_run = pm.run(qc).estimate_duration(backend.target, unit="s")
    per_run += backend.target["reset"][(0,)].duration
    per_run += backend.default_rep_delay
    return math.ceil(2 + per_run * runs)
