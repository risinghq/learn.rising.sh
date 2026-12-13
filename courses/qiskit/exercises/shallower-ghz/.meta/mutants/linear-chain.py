from qiskit import QuantumCircuit

ghz6 = QuantumCircuit(6)
ghz6.h(0)
for k in range(5):
    ghz6.cx(k, k + 1)
