import numpy as np
from qiskit import QuantumCircuit
from qiskit.circuit import Parameter
from qiskit.primitives import StatevectorEstimator
from qiskit.quantum_info import SparsePauliOp

circ = QuantumCircuit(3)
circ.ry(Parameter("a"), 0)
circ.cx(0, 1)
circ.cx(1, 2)
estimator = StatevectorEstimator()

obs_pairwise = [SparsePauliOp(p) for p in ["III", "XXX", "YYY", "ZZZ", "XYZ"]]
pairwise = estimator.run([(circ, obs_pairwise, np.linspace(0, 1, 5)[:, None])]).result()[0].data.evs

obs_column = [[SparsePauliOp(p)] for p in ["III", "XXX", "YYY", "ZZZ"]]
product = estimator.run([(circ, obs_column, np.linspace(0, 1, 6)[None, :, None])]).result()[0].data.evs

prediction = None   # TODO: your bet, the shapes of pairwise and product, as ((...), (...))
# check it with print(pairwise.shape, product.shape)
