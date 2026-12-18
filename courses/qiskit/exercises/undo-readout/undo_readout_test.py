from qiskit import QuantumCircuit, transpile
from qiskit_aer import AerSimulator
from qiskit_aer.noise import NoiseModel, ReadoutError

from undo_readout import corrected


def test_undoes_asymmetric_flips():
    got = round(corrected({"0": 7232, "1": 2768}, 0.01, 0.07), 4)
    assert got == 0.2900, f"corrected gives {got}; a qubit with p(1) = 0.29 seen through these flips should give 0.2900."


def test_stays_a_probability():
    got = [corrected({"0": 1000}, 0.02, 0.05), corrected({"1": 1000}, 0.02, 0.05)]
    assert got == [0.0, 1.0], f"All zeros and all ones give {got}, not [0.0, 1.0]."


def test_recovers_a_noisy_simulation():
    noise = NoiseModel()
    noise.add_all_qubit_readout_error(ReadoutError([[0.98, 0.02], [0.05, 0.95]]))
    backend = AerSimulator(noise_model=noise, seed_simulator=7)
    qc = QuantumCircuit(1, 1)
    qc.ry(0.6435, 0)
    qc.measure(0, 0)
    counts = backend.run(transpile(qc, backend), shots=200_000).result().get_counts()
    got = corrected(counts, 0.02, 0.05)
    assert abs(got - 0.1) < 0.004, f"The state has p(1) = 0.100; corrected gives {got:.4f} from {counts}."
