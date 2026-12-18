from qiskit import QuantumCircuit
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_ibm_runtime.fake_provider import FakeFez

BACKEND = FakeFez()


def chain(n, J, h, dt, steps):
    qc = QuantumCircuit(n)
    for _ in range(steps):
        for i in range(n - 1):
            qc.rzz(2 * J * dt, i, i + 1)
        for i in range(n):
            qc.rx(2 * h * dt, i)
    return qc


def routing_swaps(n, steps, layout):
    pm = generate_preset_pass_manager(2, backend=BACKEND, seed_transpiler=1, initial_layout=layout)
    cz = pm.run(chain(n, 1.0, 0.5, 0.1, steps)).count_ops().get("cz", 0)
    return (cz - 2 * (n - 1) * steps) // 3
