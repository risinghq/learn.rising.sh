from scipy.linalg import expm
from qiskit.quantum_info import Operator, SparsePauliOp

from trotter_step import trotter_step


def exact_step(J, h, dt):
    zz = expm(-1j * J * dt * SparsePauliOp("ZZ").to_matrix())
    x = expm(-1j * h * dt * SparsePauliOp.from_list([("IX", 1), ("XI", 1)]).to_matrix())
    return Operator(x @ zz)


def angles(circuit):
    return [round(float(item.operation.params[0]), 3) for item in circuit.data]


def matches(J, h, dt):
    got = trotter_step(J, h, dt)
    return got, got.num_qubits == 2 and Operator(got).equiv(exact_step(J, h, dt))


def test_with_j_1_h_half_and_dt_a_tenth_the_circuit_is_the_trotter_step():
    got, ok = matches(1.0, 0.5, 0.1)
    assert ok, f"The angles of your circuit are {angles(got)}; it does not match the Trotter step yet. Did you use the factor 2?"


def test_circuit_has_2_qubits_and_an_rzz_followed_by_two_rx():
    got = trotter_step(1.0, 0.5, 0.1)
    names = [item.operation.name for item in got.data]
    assert got.num_qubits == 2 and names == ["rzz", "rx", "rx"], f"Your circuit has {got.num_qubits} qubits and the gates {names}."


def test_other_values():
    got, ok = matches(0.7, 1.2, 0.3)
    assert ok, f"With J = 0.7, h = 1.2 and dt = 0.3, the angles of your circuit are {angles(got)}."


def test_without_coupling():
    got, ok = matches(0.0, 0.8, 0.25)
    assert ok, f"With J = 0, h = 0.8 and dt = 0.25, the angles of your circuit are {angles(got)}."


def test_without_field():
    got, ok = matches(1.3, 0.0, 0.4)
    assert ok, f"With J = 1.3, h = 0 and dt = 0.4, the angles of your circuit are {angles(got)}."
