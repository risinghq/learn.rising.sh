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


def max_steps(n, J, h, dt, budget):
    pm = generate_preset_pass_manager(3, backend=FakeFez(), seed_transpiler=1)
    best = 0
    for steps in range(1, 11):
        depth = chain(n, J, h, dt, steps).depth()  # TODO: measure the depth that FakeFez would run
        if depth <= budget:
            best = steps
    return best
