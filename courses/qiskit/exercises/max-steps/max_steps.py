from qiskit import QuantumCircuit
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_ibm_runtime.fake_provider import FakeFez


def step(n, J=1.0, h=0.5, dt=0.1):
    qc = QuantumCircuit(n)
    for i in range(n - 1):
        qc.rzz(2 * J * dt, i, i + 1)
    for i in range(n):
        qc.rx(2 * h * dt, i)
    return qc


def trotter(n, steps):
    qc = QuantumCircuit(n)
    for _ in range(steps):
        qc.compose(step(n), inplace=True)
    return qc


def max_steps(n, budget):
    # TODO: your code here
    return 0


print(max_steps(2, 15))
