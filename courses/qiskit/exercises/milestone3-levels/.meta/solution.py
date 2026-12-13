from qiskit import QuantumCircuit
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_ibm_runtime.fake_provider import FakeFez


def chain(n, J, h, dt, steps):
    qc = QuantumCircuit(n)
    for _ in range(steps):
        for i in range(n - 1):
            qc.rzz(2 * J * dt, i, i + 1)
        for i in range(n):
            qc.rx(2 * h * dt, i)
    return qc


def depths(n, J, h, dt, steps):
    qc = chain(n, J, h, dt, steps)
    backend = FakeFez()
    return {
        str(level): generate_preset_pass_manager(level, backend=backend, seed_transpiler=1).run(qc).depth()
        for level in range(4)
    }
