from qiskit import QuantumCircuit

ghz6 = QuantumCircuit(6)
ghz6.h(0)
# TODO: replace this ladder with something faster
for k in range(5):
    ghz6.cx(k, k + 1)

print("depth:", ghz6.depth())
