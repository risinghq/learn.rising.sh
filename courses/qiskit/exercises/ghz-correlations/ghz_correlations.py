from qiskit import QuantumCircuit
from qiskit.quantum_info import SparsePauliOp
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_ibm_runtime.executor_estimator import Estimator
from qiskit_ibm_runtime.fake_provider import FakeManilaV2

backend = FakeManilaV2()
pm = generate_preset_pass_manager(backend=backend, optimization_level=1)


def correlations(n):
    if not 2 <= n <= backend.num_qubits:
        raise ValueError(f"n must be between 2 and {backend.num_qubits}, the qubits of {backend.name}")
    ghz = QuantumCircuit(n)
    # TODO: an H on qubit 0 and a chain of CNOTs
    isa = pm.run(ghz)
    labels = ["I" * n]   # TODO: one label for each i = 1…n-1, with Z on qubits 0 and i
    ops = [SparsePauliOp(e).apply_layout(isa.layout) for e in labels]
    estimator = Estimator(mode=backend)
    estimator.options.default_shots = 4000
    estimator.options.simulator.seed_simulator = 7
    evs = estimator.run([(isa, ops)]).result()[0].data.evs
    return {e: round(float(v), 3) for e, v in zip(labels, evs)}


print(correlations(2))
