import io

from qiskit import qpy


def save(circuit):
    file = io.BytesIO()
    qpy.dump(circuit, file)
    return file.getvalue()


def load(data):
    return qpy.load(io.BytesIO(data))
