from qiskit import QuantumCircuit
from qiskit.quantum_info import SparsePauliOp
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_ibm_runtime import Batch
from qiskit_ibm_runtime.executor_estimator import Estimator
from qiskit_ibm_runtime.fake_provider import FakeBelemV2


def chain(n, J, h, dt, steps):
    qc = QuantumCircuit(n)
    for _ in range(steps):
        for q in range(1, n - 1, 2):
            qc.rzz(2 * J * dt, q, q + 1)
        for q in range(0, n - 1, 2):
            qc.rzz(2 * J * dt, q, q + 1)
        for q in range(n):
            qc.rx(2 * h * dt, q)
    return qc


def run_batch(n, J, h, dt, steps):
    backend = FakeBelemV2()
    pm = generate_preset_pass_manager(backend=backend, optimization_level=1, seed_transpiler=1)
    M = SparsePauliOp.from_sparse_list([("Z", [i], 1 / n) for i in range(n)], num_qubits=n)
    with Batch(backend=backend) as batch:
        estimator = Estimator(mode=batch)
        estimator.options.simulator.seed_simulator = 5
        jobs = []
        for k in range(1, steps + 1):
            isa = pm.run(chain(n, J, h, dt, k))
            jobs.append(estimator.run([(isa, M.apply_layout(isa.layout))], precision=0.02))
        return [float(job.result()[0].data.evs) for job in jobs]
