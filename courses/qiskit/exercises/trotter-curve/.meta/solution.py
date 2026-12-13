from qiskit import QuantumCircuit
from qiskit.quantum_info import SparsePauliOp, Statevector


def step(n, J, h, dt):
    qc = QuantumCircuit(n)
    for i in range(n - 1):
        qc.rzz(2 * J * dt, i, i + 1)
    for i in range(n):
        qc.rx(2 * h * dt, i)
    return qc


def trotter(n, J, h, dt, steps):
    qc = QuantumCircuit(n)
    for _ in range(steps):
        qc.compose(step(n, J, h, dt), inplace=True)
    return qc


def magnetization(n, axis="Z"):
    terms = [(axis, [i], 1 / n) for i in range(n)]
    return SparsePauliOp.from_sparse_list(terms, num_qubits=n)


def trotter_curve(n, J, h, dt, K):
    values = []
    for k in range(K + 1):
        state = Statevector(trotter(n, J, h, dt, k))
        values.append(float(state.expectation_value(magnetization(n)).real))
    return values


print(trotter_curve(2, 1.0, 0.5, 0.1, 3))
