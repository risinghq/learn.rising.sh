import numpy as np
from qiskit import QuantumCircuit
from qiskit.circuit import Parameter

theta = Parameter("θ")
base = QuantumCircuit(2)
base.rx(theta, 0)
base.cx(0, 1)
base.measure_all()

family = []
for value in np.linspace(0, np.pi, 21):
    circuit = base.copy()
    circuit.assign_parameters({theta: value}, inplace=True)
    family.append(circuit)
base.assign_parameters({theta: 0}, inplace=True)
