from qiskit import QuantumCircuit
from qiskit.transpiler import PassManager

from count_two_qubit_gates import CountTwoQubitGates


def counted(circuit):
    pm = PassManager([CountTwoQubitGates()])
    out = pm.run(circuit)
    return pm.property_set.get("n2q"), out


def mixed():
    qc = QuantumCircuit(3)
    qc.h(0)
    qc.cx(0, 1)
    qc.cz(1, 2)
    qc.swap(0, 2)
    return qc


def test_counts_the_two_qubit_gates():
    got, _ = counted(mixed())
    assert got == 3, f"It writes n2q = {got}."


def test_circuit_does_not_change():
    qc = mixed()
    _, out = counted(qc)
    assert out == qc, f"The circuit comes out with the gates {dict(out.count_ops())}."


def test_no_two_qubit_gates():
    qc = QuantumCircuit(2)
    qc.h(0)
    qc.x(1)
    got, _ = counted(qc)
    assert got is not None and got == 0, f"With no two-qubit gates it writes n2q = {got}."


def test_toffoli_does_not_count():
    qc = QuantumCircuit(3)
    qc.ccx(0, 1, 2)
    qc.cx(0, 1)
    got, _ = counted(qc)
    assert got == 1, f"With a Toffoli and a CX it writes n2q = {got}."


def test_more_gates():
    for n in (4, 6):
        qc = QuantumCircuit(n)
        for k in range(n - 1):
            qc.cx(k, k + 1)
        qc.measure_all()
        got, _ = counted(qc)
        assert got == n - 1, f"With n = {n} it writes n2q = {got}."
