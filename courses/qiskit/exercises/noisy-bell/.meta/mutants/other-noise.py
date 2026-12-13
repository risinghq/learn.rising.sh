from qiskit import QuantumCircuit
from qiskit_aer import AerSimulator
from qiskit_aer.noise import NoiseModel, ReadoutError, depolarizing_error


def noise_model(p_cx, p_readout):
    """Depolarizing noise on every CX and a readout that errs with probability p_readout."""
    model = NoiseModel()
    model.add_all_qubit_quantum_error(depolarizing_error(p_cx, 2), ["cx"])
    model.add_all_qubit_readout_error(
        ReadoutError([[1 - p_readout, p_readout], [p_readout, 1 - p_readout]])
    )
    return model


def measure(qc, model, shots=4000):
    sim = AerSimulator(noise_model=model, seed_simulator=7)
    return sim.run(qc, shots=shots).result().get_counts()


def wrong_fraction(counts):
    """Fraction of shots no ideal Bell could produce: 01 or 10."""
    return (counts.get("01", 0) + counts.get("10", 0)) / sum(counts.values())


bell = QuantumCircuit(2)
bell.h(0)
bell.cx(0, 1)
bell.measure_all()

bell_counts = measure(bell, noise_model(0.2, 0.02), shots=1000)
print(dict(sorted(bell_counts.items())))

# TODO: count the shots that gave 01 or 10
wrong = bell_counts.get("01", 0) + bell_counts.get("10", 0)
print(f"wrong shots: {wrong} of {sum(bell_counts.values())}")

# TODO: bet before looking at the line above: 10, 160 or 1500 wrong shots?
bet = 160
