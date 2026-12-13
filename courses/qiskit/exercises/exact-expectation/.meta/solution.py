from qiskit.quantum_info import Statevector


def exact_expectation(qc, obs):
    return float(Statevector(qc).expectation_value(obs).real)
