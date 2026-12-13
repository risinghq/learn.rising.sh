import math

import numpy as np
from qiskit import QuantumCircuit
from qiskit.primitives import StatevectorEstimator
from qiskit.quantum_info import SparsePauliOp


def spreads(precisions):
    circuit = QuantumCircuit(2)
    circuit.ry(0.9, 0)
    circuit.cx(0, 1)
    observable = SparsePauliOp("ZZ")
    table = {}
    for eps in precisions:
        values = [
            StatevectorEstimator(default_precision=eps, seed=seed)
            .run([(circuit, observable)])
            .result()[0]
            .data.evs
            for seed in range(60)
        ]
        table[str(eps)] = (math.ceil(1 / eps**2), float(np.std(values)))
    return table
