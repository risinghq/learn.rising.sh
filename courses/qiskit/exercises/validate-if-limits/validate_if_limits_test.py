from qiskit import ClassicalRegister, QuantumCircuit

from validate_if_limits import is_valid


def build(case):
    qc = QuantumCircuit(3, 3)
    big = ClassicalRegister(50, "big")
    qc.add_register(big)
    if case == "simple":
        with qc.if_test((qc.clbits[0], 1)):
            qc.x(1)
    elif case == "big-register":
        with qc.if_test((big, 15)):
            qc.x(1)
    elif case == "nested":
        with qc.if_test((qc.clbits[0], 1)):
            with qc.if_test((qc.clbits[1], 1)):
                qc.x(2)
    elif case == "measure-inside":
        with qc.if_test((qc.clbits[0], 1)):
            qc.measure(1, 2)
    elif case == "loop":
        with qc.for_loop(range(2)):
            qc.x(1)
    return qc


def test_accepts_a_simple_if():
    got = is_valid(build("simple"))
    assert got is True, f"With case = 'simple', is_valid returns {got!r}."


def test_rejects_invalid_forms():
    for case in ("big-register", "nested", "measure-inside", "loop"):
        got = is_valid(build(case))
        assert got is False, f"With case = {case!r}, is_valid returns {got!r}."
