from qiskit.quantum_info import SparsePauliOp


def isa_observable(isa, observable):
    pad = "I" * (isa.num_qubits - observable.num_qubits)
    return SparsePauliOp([pad + label for label in observable.paulis.to_labels()], observable.coeffs)
