import numpy as np
from qiskit import QuantumCircuit
from qiskit.quantum_info import SparsePauliOp, Statevector
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_aer.noise import NoiseModel, depolarizing_error
from qiskit_aer.primitives import EstimatorV2
from scipy.linalg import expm


def trotter(n, J, h, dt, steps):
    qc = QuantumCircuit(n)
    for _ in range(steps):
        for i in range(n - 1):
            qc.rzz(2 * J * dt, i, i + 1)
        for i in range(n):
            qc.rx(2 * h * dt, i)
    return qc


def noisy_curve(n, J, h, dt, steps, p):
    noise = NoiseModel()
    noise.add_all_qubit_quantum_error(depolarizing_error(p, 2), ["cx"])
    pm = generate_preset_pass_manager(1, basis_gates=["cx", "rz", "sx", "x"])
    M = SparsePauliOp.from_sparse_list([("Z", [i], 1 / n) for i in range(n)], num_qubits=n)
    circuits = [pm.run(trotter(n, J, h, dt, k)) for k in range(steps + 1)]
    estimator = EstimatorV2(options={"backend_options": {"noise_model": noise}})
    result = estimator.run([(c, M) for c in circuits]).result()
    return [float(r.data.evs) for r in result]


def exact_curve(n, J, h, dt, steps):
    terms = [("ZZ", [i, i + 1], J) for i in range(n - 1)] + [("X", [i], h) for i in range(n)]
    U = expm(-1j * dt * SparsePauliOp.from_sparse_list(terms, num_qubits=n).to_matrix())
    M = SparsePauliOp.from_sparse_list([("Z", [i], 1 / n) for i in range(n)], num_qubits=n)
    psi = Statevector.from_label("0" * n)
    valores = []
    for _ in range(steps + 1):
        valores.append(float(psi.expectation_value(M).real))
        psi = psi.evolve(U)
    return valores


def validity_time(n, J, h, dt, steps, p, tol):
    noisy = noisy_curve(n, J, h, dt, steps, p)
    exact = exact_curve(n, J, h, dt, steps)
    for k in range(steps + 1):
        if abs(noisy[k] - exact[k]) > tol:
            return k * dt
    return None
