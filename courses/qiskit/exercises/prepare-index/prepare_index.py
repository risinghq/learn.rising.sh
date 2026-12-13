from qiskit import QuantumCircuit
from qiskit.quantum_info import Statevector


def prepare(k, n):
    qc = QuantumCircuit(n)
    # TODO: add the X gates that match the bits of k
    return qc


print(Statevector(prepare(5, 4)).probabilities().round(2))
