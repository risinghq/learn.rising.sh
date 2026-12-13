from qiskit import QuantumCircuit
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_aer import AerSimulator
from qiskit_aer.noise import NoiseModel, depolarizing_error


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
    return (c.get("0" * 6, 0) + c.get("1" * 6, 0)) / sum(c.values())


p = 0.0  # TODO: depolarizing probability of each CX

p_noise = NoiseModel()
p_noise.add_all_qubit_quantum_error(depolarizing_error(p, 2), ["cx"])
fraction = correct(sample_counts(ghz(6), p_noise))
print(f"p = {p} → correct {fraction:.3f} · estimate (1-p)^5 = {(1 - p) ** 5:.3f}")
