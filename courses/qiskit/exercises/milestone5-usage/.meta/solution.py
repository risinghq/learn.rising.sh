from qiskit import QuantumCircuit
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_ibm_runtime.fake_provider import FakeManilaV2


def trotter(n, J, h, dt, steps):
    qc = QuantumCircuit(n)
    for _ in range(steps):
        for i in range(n - 1):
            qc.rzz(2 * J * dt, i, i + 1)
        for i in range(n):
            qc.rx(2 * h * dt, i)
    return qc


def estimate_usage(n, J, h, dt, steps, shots):
    backend = FakeManilaV2()
    pm = generate_preset_pass_manager(backend=backend, optimization_level=1, seed_transpiler=1)
    isas = [pm.run(trotter(n, J, h, dt, k)) for k in range(1, steps + 1)]
    pm_t = generate_preset_pass_manager(target=backend.target, optimization_level=0, scheduling_method="alap")
    wait = backend.target["reset"][(0,)].duration + backend.default_rep_delay
    usage = 2.0
    for isa in isas:
        duration = pm_t.run(isa).estimate_duration(backend.target, unit="s")
        usage += (duration + wait) * shots
    return usage
