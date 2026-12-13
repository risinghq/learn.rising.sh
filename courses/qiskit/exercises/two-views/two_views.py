from qiskit import QuantumCircuit
from qiskit.primitives import StatevectorEstimator, StatevectorSampler
from qiskit.quantum_info import SparsePauliOp

bell = QuantumCircuit(2)
bell.h(0)
bell.cx(0, 1)

observables = [SparsePauliOp(p) for p in ["ZZ", "ZI", "XX"]]
evs = StatevectorEstimator().run([(bell, observables)]).result()[0].data.evs

prediction = None   # TODO: your bet, a list with <ZZ>, <ZI> and <XX>

measured_bell = bell.copy()
measured_bell.measure_all()
bell_counts = StatevectorSampler(seed=3).run([measured_bell], shots=1024).result()[0].data.meas.get_counts()
# check it with print(evs.round(3)) and print(bell_counts)
