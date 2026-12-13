import numpy as np
from qiskit import QuantumCircuit
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_aer import AerSimulator

simulator = AerSimulator(method="stabilizer", seed_simulator=3)
pm = generate_preset_pass_manager(1, simulator)

angle = np.pi / 4

with_rz = QuantumCircuit(2)
with_rz.h(0)
with_rz.rz(angle, 0)
with_rz.cx(0, 1)
with_rz.measure_all()

try:
    rz_counts = simulator.run(pm.run(with_rz), shots=1024).result().get_counts()
    print(rz_counts)
except Exception as e:
    rz_counts = None
    print("the simulator rejects it:", type(e).__name__)
