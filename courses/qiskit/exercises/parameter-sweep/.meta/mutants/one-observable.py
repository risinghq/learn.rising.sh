import numpy as np
from qiskit import QuantumCircuit
from qiskit.circuit import Parameter
from qiskit.quantum_info import SparsePauliOp
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_ibm_runtime.executor_estimator import Estimator
from qiskit_ibm_runtime.fake_provider import FakeManilaV2

backend = FakeManilaV2()
pm = generate_preset_pass_manager(backend=backend, optimization_level=1)

a, b = Parameter("a"), Parameter("b")
circuit = QuantumCircuit(2)
circuit.rx(a, 0)
circuit.ry(b, 1)
circuit.cx(0, 1)
isa = pm.run(circuit)

# 100 sets of values for (a, b): shape (100, 2)
parameters = np.vstack([np.linspace(-np.pi, np.pi, 100), np.linspace(-4 * np.pi, 4 * np.pi, 100)]).T
# 3 observables, each in its own row: shape (3, 1)
observables = [
    [SparsePauliOp(["XX", "IY"], [0.5, 0.5])],
    [SparsePauliOp("XX")],
    [SparsePauliOp("IY")],
]
mapped = [[o.apply_layout(isa.layout) for o in row] for row in observables]

estimator = Estimator(mode=backend)
estimator.options.default_shots = 50
estimator.options.simulator.seed_simulator = 7

evs = estimator.run([(isa, mapped[:1], parameters)]).result()[0].data.evs
print("shape of evs:", evs.shape)

prediction = (3, 100)
