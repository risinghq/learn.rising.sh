from qiskit import ClassicalRegister, QuantumCircuit, QuantumRegister
from qiskit_aer.primitives import SamplerV2

q = QuantumRegister(1, "q")
c = ClassicalRegister(1, "c")
coin = QuantumCircuit(q, c)
coin.h(q[0])
coin.measure(q[0], c[0])
with coin.if_test((c[0], 1)):
    coin.x(q[0])
coin.measure(q[0], c[0])

prediction = ""   # TODO: your bet: "0", "1" or "random"

result = SamplerV2(seed=11).run([coin], shots=512).result()[0].data.c.get_counts()
# check it with print(result)
