from qiskit import ClassicalRegister, QuantumCircuit, QuantumRegister
from qiskit.quantum_info import Operator

from dag_operations import wrap


def expected(circuit):
    qc = QuantumCircuit(circuit.num_qubits)
    qc.ccx(0, 1, 2)
    qc.compose(circuit, inplace=True)
    qc.h(0)
    return qc


def toffoli_at(circuit):
    return next(([circuit.find_bit(q).index for q in inst.qubits] for inst in circuit.data if inst.operation.name == "ccx"), None)


def unitary_circuit(n):
    qc = QuantumCircuit(n)
    qc.h(0)
    qc.cx(0, 1)
    qc.t(1)
    qc.cx(1, 2)
    return qc


def test_h_goes_last_and_toffoli_first():
    qc = unitary_circuit(3)
    out = wrap(qc)
    assert Operator(out).equiv(Operator(expected(qc))), "The operator of the result is not Toffoli, the circuit and H, in that order."


def test_result_keeps_the_measurement_and_the_if_block():
    q = QuantumRegister(3, "q")
    c = ClassicalRegister(3, "c")
    qc = QuantumCircuit(q, c)
    qc.h(q[0])
    qc.measure(q[0], c[0])
    with qc.if_test((c, 1)):
        qc.rz(0.5, q[1])
    out = wrap(qc)
    ops = dict(out.count_ops())
    assert ops.get("ccx") == 1 and ops.get("h") == 2 and ops.get("measure") == 1 and ops.get("if_else") == 1, f"The operations of the result are {ops}."


def test_wider_circuit():
    for n in (4, 5):
        qc = unitary_circuit(3)
        wide = QuantumCircuit(n)
        wide.compose(qc, [0, 1, 2], inplace=True)
        wide.cx(2, n - 1)
        out = wrap(wide)
        assert Operator(out).equiv(Operator(expected(wide))), (
            f"With n = {n} the Toffoli of the result acts on qubits {toffoli_at(out)} and the operator is not the expected one."
        )
