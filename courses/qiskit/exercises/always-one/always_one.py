from qiskit import ClassicalRegister, QuantumCircuit, QuantumRegister
from qiskit_aer.primitives import SamplerV2

q = QuantumRegister(1, "q")
c = ClassicalRegister(1, "c")
always_one = QuantumCircuit(q, c)
always_one.h(q[0])
always_one.measure(q[0], c[0])
with always_one.if_test((c[0], 1)):   # TODO: change only this condition
    always_one.x(q[0])
always_one.measure(q[0], c[0])

result = SamplerV2(seed=11).run([always_one], shots=512).result()
print(result[0].data.c.get_counts())
