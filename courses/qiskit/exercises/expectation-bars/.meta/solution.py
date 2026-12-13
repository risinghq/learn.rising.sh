import matplotlib.pyplot as plt
import numpy as np
from qiskit import QuantumCircuit
from qiskit.primitives import StatevectorEstimator
from qiskit.quantum_info import SparsePauliOp


def expectation_values(circuit, labels):
    obs = np.fromiter([SparsePauliOp(e) for e in labels], dtype=object).reshape(len(labels), 1)
    res = StatevectorEstimator().run([(circuit, obs)]).result()[0]
    return res.data.evs.flatten()


def plot_bars(circuit, labels):
    """Draw one bar per label with its expectation value and return the axes."""
    figure, axes = plt.subplots()
    axes.bar(labels, expectation_values(circuit, labels))
    return axes


bell = QuantumCircuit(2)
bell.h(0)
bell.cx(0, 1)
print(expectation_values(bell, ["ZZ", "XX", "YY", "ZI", "IZ"]))
