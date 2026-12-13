import numpy as np
from qiskit.circuit.library import efficient_su2
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_aer import AerSimulator

simulator = AerSimulator(method="stabilizer", seed_simulator=3)
pm = generate_preset_pass_manager(1, simulator)


def to_clifford(params):
    # TODO: round each angle to the nearest multiple of π/2
    return np.asarray(params)


base = efficient_su2(12)
params = np.random.default_rng(7).uniform(0, 2 * np.pi, base.num_parameters)

measured = base.copy()
measured.measure_all()
try:
    counts = simulator.run(pm.run(measured.assign_parameters(to_clifford(params))), shots=1024).result().get_counts()
    print(len(counts), "distinct strings of 12 bits")
except Exception as e:
    print("the simulator rejects it:", type(e).__name__)
