from qiskit import QuantumCircuit
from qiskit.primitives import StatevectorSampler

circuit = QuantumCircuit(3)
circuit.x([0, 2])
circuit.measure_all()

prediction = ""   # TODO: your bet, in quotes: what bit string does Qiskit return?

measured = StatevectorSampler(seed=7).run([circuit], shots=128).result()[0].data.meas.get_counts()
# check it with print(measured)
