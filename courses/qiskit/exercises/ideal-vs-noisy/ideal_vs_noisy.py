from qiskit import QuantumCircuit
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_aer import AerSimulator
from qiskit_aer.noise import NoiseModel, depolarizing_error

n = 6


def ghz(n):
    qc = QuantumCircuit(n)
    qc.h(0)
    for k in range(n - 1):
        qc.cx(k, k + 1)
    qc.measure_all()
    return qc


def sample_counts(qc, noise, shots=4000):
    sim = AerSimulator(noise_model=noise, seed_simulator=5)
    isa = generate_preset_pass_manager(1, backend=sim).run(qc)
    return sim.run(isa, shots=shots).result().get_counts()


def correct(c):
    return (c.get("0" * n, 0) + c.get("1" * n, 0)) / sum(c.values())


cx_noise = NoiseModel()
cx_noise.add_all_qubit_quantum_error(depolarizing_error(0.02, 2), ["cx"])

ideal = correct(sample_counts(ghz(n), None))
noisy = correct(sample_counts(ghz(n), cx_noise))

bet = None  # TODO: your bet: the fraction of correct shots with noise, a number between 0 and 1
# check it with print(ideal, noisy)
