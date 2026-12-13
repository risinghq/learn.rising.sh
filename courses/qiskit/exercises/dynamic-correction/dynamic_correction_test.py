from qiskit_aer import AerSimulator

from dynamic_correction import correction


def test_second_measurement_is_always_zero():
    counts = AerSimulator(seed_simulator=7).run(correction(), shots=128).result().get_counts()
    ones = sum(n for bits, n in counts.items() if bits[0] == "1")
    assert ones == 0, f"`correction()` gives the counts {counts}; the second bit is 1 in {ones} shots."
