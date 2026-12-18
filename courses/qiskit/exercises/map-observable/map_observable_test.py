from qiskit import QuantumCircuit
from qiskit.primitives import StatevectorEstimator
from qiskit.quantum_info import SparsePauliOp
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_ibm_runtime.fake_provider import FakeBelemV2

from map_observable import isa_observable


def value(qc, label):
    pm = generate_preset_pass_manager(optimization_level=1, backend=FakeBelemV2(), seed_transpiler=1)
    isa = pm.run(qc)
    observable = isa_observable(isa, SparsePauliOp(label))
    return StatevectorEstimator().run([(isa, observable)]).result()[0].data.evs


def test_bell_on_two_qubits():
    qc = QuantumCircuit(2)
    qc.h(0)
    qc.cx(0, 1)
    got = value(qc, "ZZ")
    assert abs(got - 1) < 1e-6, f"For a Bell pair, ⟨ZZ⟩ should be 1 and gave {got:.3f}."


def test_pair_on_qubits_0_and_2():
    qc = QuantumCircuit(3)
    qc.h(0)
    qc.cx(0, 2)
    got = value(qc, "ZIZ")
    assert abs(got - 1) < 1e-6, f"For a pair on qubits 0 and 2, ⟨ZIZ⟩ should be 1 and gave {got:.3f}."


def test_flipped_qubit_0():
    qc = QuantumCircuit(3)
    qc.x(0)
    qc.cx(0, 2)
    got = value(qc, "IIZ")
    assert abs(got + 1) < 1e-6, f"With qubit 0 flipped, ⟨Z⟩ on qubit 0 should be -1 and gave {got:.3f}."


def test_routed_triangle():
    qc = QuantumCircuit(3)
    qc.x(0)
    qc.cx(0, 1)
    qc.cx(1, 2)
    qc.cx(0, 2)
    got = value(qc, "ZII")
    assert abs(got - 1) < 1e-6, f"In state 011, ⟨Z⟩ on qubit 2 should be 1 and gave {got:.3f}. The routing moved qubits after the layout."
