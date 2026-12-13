import numpy as np
from qiskit import QuantumCircuit
from qiskit.circuit import Parameter

theta = Parameter("θ")
base = QuantumCircuit(2)
# TODO: complete base, only once, with the parameter theta

family = []   # TODO: 21 circuits derived from base
print(len(family), "circuits")
