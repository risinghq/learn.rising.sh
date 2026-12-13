from qiskit import ClassicalRegister, QuantumCircuit, QuantumRegister
from qiskit_aer.primitives import SamplerV2


def until_one():
    q = QuantumRegister(1, "q")
    c = ClassicalRegister(1, "c")
    qc = QuantumCircuit(q, c)
    qc.h(q[0])
    qc.measure(q[0], c[0])
    with qc.while_loop((c, 0)):
        qc.h(q[0])
        qc.measure(q[0], c[0])
    return qc


result = SamplerV2(seed=11).run([until_one()], shots=500).result()
print(result[0].data.c.get_counts())
