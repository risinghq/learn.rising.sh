from qiskit import qasm2


def exact_text(qc):
    try:
        return qasm2.dumps(qc)
    except qasm2.QASM2Error:
        return None
