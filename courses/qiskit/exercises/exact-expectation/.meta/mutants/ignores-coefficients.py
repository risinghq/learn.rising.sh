from qiskit.quantum_info import SparsePauliOp, Statevector


def exact_expectation(qc, obs):
    state = Statevector(qc)
    return float(sum(state.expectation_value(SparsePauliOp(p)).real for p in obs.paulis))
