from qiskit import qasm3


def save(circuit):
    return qasm3.dumps(circuit)


def load(data):
    return qasm3.loads(data)
