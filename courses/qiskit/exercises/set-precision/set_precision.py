import numpy as np
from qiskit import QuantumCircuit
from qiskit.circuit import Parameter
from qiskit.primitives import StatevectorEstimator
from qiskit.quantum_info import SparsePauliOp

circuit = QuantumCircuit(2)
circuit.ry(Parameter("theta"), 0)
circuit.h(0)
circuit.cx(0, 1)
observable = SparsePauliOp(["II", "XX", "YY", "ZZ"], coeffs=[1, 1, -1, 1])
values = [[0], [np.pi / 6], [np.pi / 2]]

exact = StatevectorEstimator().run([(circuit, observable, values)]).result()[0].data.evs

precision = 0.5   # TODO: pick a smaller value

noisy = StatevectorEstimator(seed=1).run([(circuit, observable, values)], precision=precision).result()[0].data.evs
worst_error = float(np.abs(noisy - exact).max())
print(noisy, f"· worst error {worst_error:.4f}")
