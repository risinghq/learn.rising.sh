from qiskit import QuantumCircuit
from qiskit.primitives import StatevectorSampler


def measure_in_y(preparation):
    """Return a copy of `preparation` that measures qubit 0 in the Y basis."""
    qc = preparation.copy()
    # TODO: basis change to measure Y
    qc.measure_all()
    return qc


plus_i = QuantumCircuit(1)
plus_i.h(0)
plus_i.s(0)  # prepares |+i⟩, the eigenstate of Y with value +1

y_counts = StatevectorSampler(seed=7).run([measure_in_y(plus_i)], shots=512).result()[0].data.meas.get_counts()
print(y_counts)
