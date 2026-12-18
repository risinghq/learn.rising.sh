from qiskit import qasm2


def exact_text(qc):
    # TODO: return the OpenQASM 2 text only if it gives back the same circuit
    return qasm2.dumps(qc)
