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
    return []  # TODO: ⟨M⟩ at t = 0, dt, …, steps·dt with exp(-i H dt) from |0…0⟩


def validity_time(n, J, h, dt, steps, p, tol):
    noisy = noisy_curve(n, J, h, dt, steps, p)
    exact = exact_curve(n, J, h, dt, steps)
    # TODO: return the first t = k·dt where |noisy - exact| exceeds tol, or None
    return None
