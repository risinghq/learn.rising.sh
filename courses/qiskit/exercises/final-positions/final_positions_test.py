from qiskit import QuantumCircuit, transpile
from qiskit.circuit.library import QFTGate
from qiskit.transpiler import CouplingMap, PassManager
from qiskit.transpiler.passes import SabreSwap

from final_positions import final_positions


def test_lesson_routing():
    routed = QuantumCircuit(7)
    routed.h(0)
    for a in range(3):
        routed.swap(a, a + 1)
    routed.cx(3, 4)
    for a in range(6, 1, -1):
        routed.swap(a, a - 1)
    routed.cx(1, 0)
    got = final_positions(routed)
    assert got == [4, 0, 2, 3, 5, 6, 1], (
        f"For the lesson's 7-qubit routing, `final_positions` returns {got}."
    )


def test_matches_sabre_final_layout():
    qft = QuantumCircuit(6)
    qft.append(QFTGate(6), range(6))
    flat = transpile(qft, basis_gates=["cx", "u"], optimization_level=0)
    pm = PassManager([SabreSwap(CouplingMap.from_line(6), seed=1)])
    routed = pm.run(flat)
    final = pm.property_set["final_layout"]
    want = [final[q] for q in flat.qubits]
    got = final_positions(routed)
    assert got == want, f"For a 6-qubit QFT routed by Sabre, `final_positions` returns {got}."
