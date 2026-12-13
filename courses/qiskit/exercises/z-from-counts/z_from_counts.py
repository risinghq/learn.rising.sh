from qiskit import QuantumCircuit
from qiskit.primitives import StatevectorEstimator, StatevectorSampler
from qiskit.quantum_info import SparsePauliOp

ry = QuantumCircuit(3)
ry.ry(0.8, 0)

z0_estimator = float(StatevectorEstimator().run([(ry, SparsePauliOp("IIZ"))]).result()[0].data.evs)

measured_ry = ry.copy()
measured_ry.measure_all()
ry_counts = StatevectorSampler(seed=5).run([measured_ry], shots=20000).result()[0].data.meas.get_counts()


def z_from_counts(counts, k):
    # TODO: average of +1 (bit 0) and -1 (bit 1) for qubit k over all shots
    return 0.0


print(f"Estimator: {z0_estimator:.3f} · Sampler: {z_from_counts(ry_counts, 0):.3f}")
