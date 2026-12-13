from qiskit import QuantumCircuit
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_aer import AerSimulator
from qiskit_aer.noise import NoiseModel, ReadoutError


def readout_model(p01, p10):
    noise = NoiseModel()
    noise.add_all_qubit_readout_error(ReadoutError([[1 - p01, p01], [p10, 1 - p10]]))
    return noise


one = QuantumCircuit(1)
one.x(0)
one.measure_all()

sim = AerSimulator(noise_model=readout_model(0.05, 0.10), seed_simulator=5)
one_counts = sim.run(generate_preset_pass_manager(1, backend=sim).run(one), shots=20000).result().get_counts()
print(one_counts, f"· reads 0 {one_counts.get('0', 0) / 20000:.1%} of the time")
