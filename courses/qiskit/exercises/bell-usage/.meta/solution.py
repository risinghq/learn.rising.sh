import math

from qiskit import QuantumCircuit
from qiskit.transpiler import generate_preset_pass_manager


def estimate_bell(backend, shots):
    bell = QuantumCircuit(2)
    bell.h(0)
    bell.cx(0, 1)
    bell.measure_all()
    pm = generate_preset_pass_manager(
        target=backend.target, optimization_level=0, scheduling_method="alap"
    )
    per_run = pm.run(bell).estimate_duration(backend.target, unit="s")
    per_run += backend.target["reset"][(0,)].duration
    per_run += backend.default_rep_delay
    return math.ceil(2 + per_run * shots)
