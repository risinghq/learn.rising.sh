from qiskit.quantum_info import SparsePauliOp

from measurement_bases import measurement_bases


def chain(n, letters):
    return SparsePauliOp.from_sparse_list(
        [(p * 2, [i, i + 1], 1) for p in letters for i in range(n - 1)], num_qubits=n
    )


def covers(basis, label):
    return all(t in ("I", b) for t, b in zip(label, basis, strict=True))


def test_ising_needs_two_settings():
    ising = chain(4, "Z") + SparsePauliOp.from_sparse_list(
        [("X", [i], 1) for i in range(4)], num_qubits=4
    )
    got = sorted(measurement_bases(ising))
    assert got == ["XXXX", "ZZZZ"], f"For the 4-spin Ising model the settings are {got}."


def test_heisenberg_needs_three_settings():
    got = sorted(measurement_bases(chain(5, "XYZ")))
    assert got == ["XXXXX", "YYYYY", "ZZZZZ"], (
        f"For the 5-spin Heisenberg chain the settings are {got}."
    )


def test_every_term_is_covered_by_a_setting():
    observable = SparsePauliOp(["XXII", "IYYI", "ZIIZ", "IIXY", "YIIX"])
    bases = measurement_bases(observable)
    for label in observable.paulis.to_labels():
        assert any(covers(b, label) for b in bases), (
            f"No setting in {bases} measures the term {label}."
        )
    assert len(bases) < len(observable), (
        f"{len(observable)} terms gave {len(bases)} settings: nothing was grouped."
    )


def test_idle_qubits_are_measured_in_z():
    got = measurement_bases(SparsePauliOp(["XIY"]))
    assert got == ["XZY"], (
        f"For the single term XIY the settings are {got}. A qubit no term acts on stays in Z."
    )
