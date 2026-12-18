from qiskit import qasm2


def exact_text(qc):
    try:
        text = qasm2.dumps(qc)
        qasm2.loads(text)
    except qasm2.QASM2Error:
        return None
    return text
