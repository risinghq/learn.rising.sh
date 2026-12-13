from qiskit_aer import AerSimulator

from single_if_register import circuit


def count_ifs(qc):
    total = 0
    for inst in qc.data:
        total += inst.operation.name == "if_else"
        total += sum(count_ifs(block) for block in getattr(inst.operation, "blocks", ()))
    return total


def run(bits):
    qc = circuit(bits)
    counts = AerSimulator(seed_simulator=7).run(qc, shots=128).result().get_counts()
    return counts, count_ifs(qc)


def test_only_register_11_triggers_the_x():
    for bits, expected in ((0, "0 00"), (1, "0 01"), (2, "0 10"), (3, "1 11")):
        got = run(bits)
        assert list(got[0]) == [expected] and got[1] == 1, (
            f"With bits = {bits}, `circuit` gives (counts, number of ifs) = {got}; expected {expected!r} and 1 if."
        )
