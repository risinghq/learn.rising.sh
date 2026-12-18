import numpy as np
from qiskit import QuantumCircuit
from qiskit.quantum_info import Clifford, Pauli

from pauli_through_gates import pauli_through_gates


def expected(label, gates):
    circuit = QuantumCircuit(len(label.lstrip("+-")))
    for name, qubits in gates:
        getattr(circuit, name)(*qubits)
    got = Pauli(label).evolve(Clifford(circuit), frame="s").to_label()
    return got if got[0] in "+-" else "+" + got


def check(label, gates):
    got = pauli_through_gates(label, gates)
    want = expected(label, gates)
    assert got == want, (
        f"pauli_through_gates({label!r}, {gates}) returned {got!r}, expected {want!r}."
    )


def test_single_qubit_gates():
    for label, gate in [("X", "h"), ("Z", "h"), ("Y", "h"), ("X", "s"), ("Y", "s"), ("-Y", "s")]:
        check(label, [(gate, [0])])


def test_cx_spreads_x_forward_and_z_backward():
    for label in ["IX", "XI", "ZI", "IZ", "YI", "IY", "YY", "XZ", "ZY"]:
        check(label, [("cx", [0, 1])])
        check(label, [("cx", [1, 0])])


def test_the_figure_circuit():
    circuit = [("h", [0]), ("cx", [0, 1]), ("cx", [1, 2]), ("s", [2]), ("h", [2])]
    for row in ["IIZ", "IZI", "ZII"]:
        check(row, circuit)


def test_random_circuits_on_four_qubits():
    rng = np.random.default_rng(11)
    for _ in range(200):
        label = "".join(rng.choice(list("IXYZ"), 4))
        gates = []
        for _ in range(12):
            name = rng.choice(["h", "s", "cx"])
            qubits = rng.choice(4, 2 if name == "cx" else 1, replace=False).tolist()
            gates.append((str(name), qubits))
        check(label, gates)
