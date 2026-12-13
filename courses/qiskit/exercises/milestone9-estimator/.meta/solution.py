from qiskit import QuantumCircuit
from qiskit.quantum_info import SparsePauliOp
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_ibm_runtime.executor_estimator import Estimator
from qiskit_ibm_runtime.fake_provider import FakeManilaV2


def trotter(n, J, h, dt, steps):
    qc = QuantumCircuit(n)
    for _ in range(steps):
        for i in range(n - 1):
            qc.rzz(2 * J * dt, i, i + 1)
        for i in range(n):
            qc.rx(2 * h * dt, i)
    return qc


def measure(n, J, h, dt, steps):
    backend = FakeManilaV2()
    pm = generate_preset_pass_manager(1, backend=backend, seed_transpiler=1)
    M = SparsePauliOp.from_sparse_list([("Z", [i], 1 / n) for i in range(n)], num_qubits=n)
    isas = [pm.run(trotter(n, J, h, dt, k)) for k in range(1, steps + 1)]
    estimator = Estimator(mode=backend)
    estimator.options.simulator.seed_simulator = 5
    result = estimator.run([(isa, M.apply_layout(isa.layout)) for isa in isas]).result()
    return [float(pub.data.evs) for pub in result]
