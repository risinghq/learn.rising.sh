from qiskit import QuantumCircuit
from qiskit.quantum_info import SparsePauliOp
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_ibm_runtime.executor_estimator import Estimator
from qiskit_ibm_runtime.fake_provider import FakeManilaV2

backend = FakeManilaV2()
pm = generate_preset_pass_manager(backend=backend, optimization_level=1)

bell = QuantumCircuit(2)
bell.h(0)
bell.cx(0, 1)

labels = ["IZ", "IX", "ZI", "XI", "ZZ", "XX"]
isa_bell = pm.run(bell)
mapped = [SparsePauliOp(e).apply_layout(isa_bell.layout) for e in labels]

estimator = Estimator(mode=backend)
estimator.options.default_shots = 5000
estimator.options.simulator.seed_simulator = 7

# TODO: run one PUB with isa_bell and the six mapped observables, and store in `values`
# a dict label -> expectation value, rounded to 2 decimals
values = {}
print(values)

# TODO: bet which labels will come out near 1. Write them in the list.
prediction = []
