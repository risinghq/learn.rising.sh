from qiskit import QuantumCircuit
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_aer import AerSimulator

simulator = AerSimulator(method="stabilizer", seed_simulator=3)
pm = generate_preset_pass_manager(1, simulator)

ghz100 = QuantumCircuit(100)
ghz100.h(0)
for k in range(99):
    ghz100.cx(k, k + 1)
ghz100.measure_all()

ghz_counts = simulator.run(pm.run(ghz100), shots=1024).result().get_counts()

prediction = None   # TODO: your bet, how many distinct strings appear in the 1024 shots?
# check it with print(len(ghz_counts), "distinct strings of", len(next(iter(ghz_counts))), "bits")
