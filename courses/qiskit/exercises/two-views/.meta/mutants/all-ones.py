from qiskit import QuantumCircuit
from qiskit.primitives import StatevectorEstimator
from qiskit.quantum_info import SparsePauliOp

bell = QuantumCircuit(2)
bell.h(0)
bell.cx(0, 1)

observables = [SparsePauliOp(p) for p in ["ZZ", "ZI", "XX"]]
evs = StatevectorEstimator().run([(bell, observables)]).result()[0].data.evs

prediction = [1, 1, 1]
