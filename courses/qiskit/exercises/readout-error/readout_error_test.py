from qiskit import QuantumCircuit
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_aer import AerSimulator

from readout_error import readout_model

SHOTS = 20000


def wrong_readings(p01, p10, prepared):
    """Fraction of shots in which each qubit is read differently from how it was prepared."""
    qc = QuantumCircuit(len(prepared))
    for qubit, bit in enumerate(prepared):
        if bit:
            qc.x(qubit)
    qc.measure_all()
    sim = AerSimulator(noise_model=readout_model(p01, p10), seed_simulator=3)
    counts = sim.run(generate_preset_pass_manager(1, backend=sim).run(qc), shots=SHOTS).result().get_counts()
    return [
        sum(n for bits, n in counts.items() if int(bits[-1 - qubit]) != bit) / SHOTS
        for qubit, bit in enumerate(prepared)
    ]


def test_one_reads_zero_ten_percent_of_the_time():
    got = wrong_readings(0.05, 0.10, [1])
    assert abs(got[0] - 0.10) < 0.01, f"Preparing |1⟩ you read 0 {got[0]:.1%} of the time."


def test_zero_reads_one_five_percent_of_the_time():
    got = wrong_readings(0.05, 0.10, [0])
    assert abs(got[0] - 0.05) < 0.01, f"Preparing |0⟩ you read 1 {got[0]:.1%} of the time."


def test_asymmetric_two_qubits():
    got = wrong_readings(0.2, 0.0, [0, 1])
    assert abs(got[0] - 0.2) < 0.015 and got[1] == 0, (
        f"With p01 = 0.2, p10 = 0.0 and prepared = [0, 1] (one entry per qubit), the wrong readings per qubit are {got}."
    )


def test_three_qubits():
    got = wrong_readings(0.0, 0.3, [1, 1, 0])
    assert abs(got[0] - 0.3) < 0.015 and abs(got[1] - 0.3) < 0.015 and got[2] == 0, (
        f"With p01 = 0.0, p10 = 0.3 and prepared = [1, 1, 0] (one entry per qubit), the wrong readings per qubit are {got}."
    )
