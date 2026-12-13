import numpy as np
from qiskit import QuantumCircuit, transpile
from qiskit.quantum_info import SparsePauliOp, Statevector
from qiskit_ibm_runtime.fake_provider import FakeFez
from scipy.linalg import expm

FEZ = FakeFez()


def trotter(n, J, h, dt, steps):
    qc = QuantumCircuit(n)
    for _ in range(steps):
        for i in range(n - 1):
            qc.rzz(2 * J * dt, i, i + 1)
        for i in range(n):
            qc.rx(2 * h * dt, i)
    return qc


def evaluate(n, J, h, T, steps):
    dt = T / steps
    H = SparsePauliOp.from_sparse_list(
        [("ZZ", [i, i + 1], J) for i in range(n - 1)] + [("X", [i], h) for i in range(n)], num_qubits=n
    ).to_matrix()
    M = SparsePauliOp.from_sparse_list([("Z", [i], 1 / n) for i in range(n)], num_qubits=n)
    psi0 = np.zeros(2**n, dtype=complex)
    psi0[0] = 1
    error = 0.0
    for k in range(steps + 1):
        psi = expm(-1j * H * k * dt) @ psi0
        exact = float(np.real(np.vdot(psi, M.to_matrix() @ psi)))
        error = max(error, abs(exact - float(np.real(Statevector(trotter(n, J, h, dt, k)).expectation_value(M)))))
    qc = trotter(n, J, h, dt, steps)
    qc.measure_all()
    return error, transpile(qc, FEZ, optimization_level=1, seed_transpiler=7).depth()


def choose_steps(n, J, h, T):
    for steps in range(1, 21):
        error, depth = evaluate(n, J, h, T, steps)
        if error < 0.02 and depth <= 200:
            return steps
    return 0
