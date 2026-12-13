import numpy as np
from qiskit import QuantumCircuit
from qiskit.quantum_info import SparsePauliOp
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_aer.noise import NoiseModel, depolarizing_error
from qiskit_aer.primitives import EstimatorV2


def trotter(n, J, h, dt, steps):
    qc = QuantumCircuit(n)
    for _ in range(steps):
        for i in range(n - 1):
            qc.rzz(2 * J * dt, i, i + 1)
        for i in range(n):
            qc.rx(2 * h * dt, i)
    return qc


def fold(qc, k):
    out = qc.copy()
    for _ in range(k):
        out.barrier()
        out.compose(qc.inverse(), inplace=True)
        out.barrier()
        out.compose(qc, inplace=True)
    return out


def extrapolate(factors, values):
    slope, intercept = np.polyfit(factors, np.log(values), 1)
    return float(np.exp(intercept))


def zne(n, J, h, dt, steps, p):
    noise = NoiseModel()
    noise.add_all_qubit_quantum_error(depolarizing_error(p, 2), ["cx"])
    pm = generate_preset_pass_manager(1, basis_gates=["cx", "rz", "sx", "x"])
    M = SparsePauliOp.from_sparse_list([("Z", [i], 1 / n) for i in range(n)], num_qubits=n)
    base = trotter(n, J, h, dt, steps)
    circuits = [pm.run(fold(base, k)) for k in (0, 1, 2)]
    estimator = EstimatorV2(options={"backend_options": {"noise_model": noise}})
    values = [float(r.data.evs) for r in estimator.run([(c, M) for c in circuits]).result()]
    return values[0], extrapolate([1, 3, 5], values)
