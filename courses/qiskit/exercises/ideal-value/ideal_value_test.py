from qiskit import QuantumCircuit
from qiskit.quantum_info import SparsePauliOp, Statevector
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_ibm_runtime.fake_provider import FakeBelemV2

from ideal_value import ideal_value


def transpile_on(qc, layout):
    pm = generate_preset_pass_manager(
        optimization_level=1, backend=FakeBelemV2(), initial_layout=layout
    )
    return pm.run(qc)


def ideal(qc, obs):
    return float(Statevector(qc).expectation_value(obs).real)


def bell():
    qc = QuantumCircuit(2)
    qc.h(0)
    qc.cx(0, 1)
    return qc


def test_observable_follows_qubit_0_through_the_layout():
    qc = QuantumCircuit(2)
    qc.x(0)
    obs = SparsePauliOp("IZ")
    got = round(ideal_value(transpile_on(qc, [4, 3]), obs), 6)
    assert abs(got - ideal(qc, obs)) < 1e-6, (
        f"With the observable IZ and qubit 0 on physical qubit 4, `ideal_value` returns {got}."
    )


def test_all_terms():
    qc = bell()
    for labels in (["ZZ", "XX"], ["ZZ", "XX", "YY"]):
        obs = SparsePauliOp(labels)
        got = round(ideal_value(transpile_on(qc, [2, 1]), obs), 6)
        assert abs(got - ideal(qc, obs)) < 1e-6, (
            f"With the observable {labels}, `ideal_value` returns {got}."
        )


def test_three_qubits_with_a_layout():
    qc = QuantumCircuit(3)
    qc.h(0)
    qc.cx(0, 1)
    qc.x(2)
    obs = SparsePauliOp(["ZZI", "IIZ", "XXI"])
    got = round(ideal_value(transpile_on(qc, [4, 3, 1]), obs), 6)
    assert abs(got - ideal(qc, obs)) < 1e-6, (
        f"With a 3-qubit circuit on physical qubits 4, 3 and 1, `ideal_value` returns {got}."
    )
