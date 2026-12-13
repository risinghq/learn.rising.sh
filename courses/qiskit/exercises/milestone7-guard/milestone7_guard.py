import math

from qiskit import QuantumCircuit
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_ibm_runtime.fake_provider import FakeFez


def chain(n, J, h, dt, steps):
    qc = QuantumCircuit(n)
    for _ in range(steps):
        for q in range(1, n - 1, 2):
            qc.rzz(2 * J * dt, q, q + 1)
        for q in range(0, n - 1, 2):
            qc.rzz(2 * J * dt, q, q + 1)
        for q in range(n):
            qc.rx(2 * h * dt, q)
    return qc


def guard(n, J, h, dt, steps, shots, remaining_s, enabled):
    backend = FakeFez()
    pm = generate_preset_pass_manager(backend=backend, optimization_level=1, seed_transpiler=1)
    timing = generate_preset_pass_manager(target=backend.target, optimization_level=0, scheduling_method="alap")
    wait = 0  # TODO: the reset of qubit 0 plus the backend's default rep_delay
    usage_s = 0
    for k in range(1, steps + 1):
        duration = timing.run(pm.run(chain(n, J, h, dt, k))).estimate_duration(backend.target, unit="s")
        usage_s += math.ceil(2 + (duration + wait) * shots)
    return enabled, usage_s  # TODO: the usage must also fit in remaining_s
