import matplotlib.pyplot as plt
import numpy as np
from qiskit import QuantumCircuit
from qiskit.primitives import StatevectorEstimator
from qiskit.quantum_info import SparsePauliOp


def expectation_values(circuit, labels):
    # TODO: compute the expectation value of each label with the Estimator
    return np.zeros(len(labels))


def plot_bars(circuit, labels):
    """Draw one bar per label with its expectation value and return the axes."""
    figure, axes = plt.subplots()
    # TODO: draw the bars on `axes`
    return axes


bell = QuantumCircuit(2)
bell.h(0)
bell.cx(0, 1)
print(expectation_values(bell, ["ZZ", "XX", "YY", "ZI", "IZ"]))
