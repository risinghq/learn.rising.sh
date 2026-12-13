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
    pm = generate_preset_pass_manager(3, backend=FakeFez(), seed_transpiler=1)
    return {str(level): pm.run(qc).depth() for level in range(4)}
