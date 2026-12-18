from qiskit import qasm2


def exact_text(qc):
    try:
        text = qasm2.dumps(qc)
        same = qasm2.loads(text) == qc
    except qasm2.QASM2Error:
        return None
    return text if same else None
