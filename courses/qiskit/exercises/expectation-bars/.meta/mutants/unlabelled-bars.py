import matplotlib.pyplot as plt
import numpy as np
from qiskit.primitives import StatevectorEstimator
from qiskit.quantum_info import SparsePauliOp


def expectation_values(circuit, labels):
    obs = np.fromiter([SparsePauliOp(e) for e in labels], dtype=object).reshape(len(labels), 1)
    return StatevectorEstimator().run([(circuit, obs)]).result()[0].data.evs.flatten()


def plot_bars(circuit, labels):
    figure, axes = plt.subplots()
    axes.bar(range(len(labels)), expectation_values(circuit, labels))
    return axes
