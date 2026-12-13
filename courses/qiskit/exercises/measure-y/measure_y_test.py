from qiskit import QuantumCircuit

from circuits import counts

from measure_y import measure_in_y


def prepared(*gates):
    qc = QuantumCircuit(1)
    for name in gates:
        getattr(qc, name)(0)
    return qc


def share_of_ones(preparation):
    shots = 4000
    return counts(measure_in_y(preparation), shots=shots, seed=3).get("1", 0) / shots


def test_plus_i_always_gives_0():
    got = sorted(counts(measure_in_y(prepared("h", "s"))))
    assert got == ["0"], f"The outcomes are {got}. Without the basis change, measuring |+i⟩ in Z gives 0 or 1 at random."


def test_minus_i_always_gives_1():
    got = sorted(counts(measure_in_y(prepared("h", "sdg"))))
    assert got == ["1"], f"The outcomes are {got}. |−i⟩ has Y value −1: the bit must be 1."


def test_eigenstates_of_x_and_z_are_random():
    for gates in (("h",), ()):
        share = share_of_ones(prepared(*gates))
        assert abs(share - 0.5) < 0.05, (
            f"With the preparation {gates or 'empty'} and seed = 3, bit 1 shows up a fraction {round(share, 2)} of the time."
        )


def test_input_is_not_modified():
    original = prepared("h", "s")
    measure_in_y(original)
    names = [i.operation.name for i in original.data]
    assert names == ["h", "s"], f"After calling `measure_in_y`, the original preparation has the gates {names}."
