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

p_cx = 0.01  # TODO: raise this error
more_counts = measure(bell, noise_model(p_cx, 0.02))
more_fraction = wrong_fraction(more_counts)
print(f"p_cx = {p_cx}: {more_fraction:.1%} of the shots are wrong")
