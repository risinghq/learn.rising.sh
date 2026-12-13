import os

from qiskit import QuantumCircuit
from qiskit.circuit import Parameter

from qpy_round_trip import load, save


def with_flow():
    theta = Parameter("θ")
    qc = QuantumCircuit(1, 1)
    qc.rx(theta, 0)
    qc.measure(0, 0)
    with qc.if_test((qc.clbits[0], 1)):
        qc.x(0)
    return qc


def with_loops():
    a, b = Parameter("a"), Parameter("b")
    qc = QuantumCircuit(2, 2)
    qc.ry(a, 0)
    qc.crz(b, 0, 1)
    with qc.for_loop(range(3)):
        qc.h(1)
    qc.measure([0, 1], [0, 1])
    return qc


def bell():
    qc = QuantumCircuit(2)
    qc.h(0)
    qc.cx(0, 1)
    qc.measure_all()
    return qc


def test_save_returns_bytes():
    data = save(with_flow())
    assert isinstance(data, bytes) and data, (
        "`save` must return the bytes of the QPY file, not a text or a list."
    )


def test_load_returns_the_same_circuit_with_parameter_and_if_test():
    circuit = with_flow()
    loaded = load(save(circuit))
    assert isinstance(loaded, QuantumCircuit), (
        "`load` must return one circuit: `qpy.load` returns a list."
    )
    assert loaded == circuit, "The circuit it loads is not equal to the one you saved."


def test_other_circuits():
    for make in (bell, with_loops):
        circuit = make()
        loaded = load(save(circuit))
        got = dict(loaded.count_ops()) if isinstance(loaded, QuantumCircuit) else type(loaded).__name__
        assert loaded == circuit, f"With `{make.__name__}()`, `load` returns {got!r}."


def test_does_not_touch_the_disk():
    before = sorted(os.listdir("."))
    load(save(bell()))
    created = sorted(set(os.listdir(".")) - set(before))
    assert not created, f"`save` and `load` left {created} on the disk."
