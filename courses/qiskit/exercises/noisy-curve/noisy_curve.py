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


def noisy_curve(n, J, h, dt, steps, p):
    noise = NoiseModel()  # TODO: add a two-qubit depolarizing error, with probability p, to every cx
    pm = generate_preset_pass_manager(1, basis_gates=["cx", "rz", "sx", "x"])
    M = SparsePauliOp.from_sparse_list([("Z", [i], 1 / n) for i in range(n)], num_qubits=n)
    circuits = [pm.run(trotter(n, J, h, dt, k)) for k in range(steps + 1)]
    estimator = EstimatorV2(options={"backend_options": {"noise_model": noise}})
    result = estimator.run([(c, M) for c in circuits]).result()
    return [float(r.data.evs) for r in result]
