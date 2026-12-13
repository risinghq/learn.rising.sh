from qiskit import QuantumCircuit
from qiskit.quantum_info import Clifford, random_clifford
from qiskit.transpiler import PassManager
from qiskit.transpiler.passes import HighLevelSynthesis
from qiskit.transpiler.passes.synthesis.high_level_synthesis import HLSConfig

from clifford_plugin import MyClifford


def synthesized(cl_circuit, fallback):
    methods = [(MyClifford(), {}), "greedy"] if fallback else [(MyClifford(), {})]
    circuit = PassManager([HighLevelSynthesis(hls_config=HLSConfig(clifford=methods))]).run(cl_circuit)
    return None if "clifford" in circuit.count_ops() else circuit


def outcome(n, seed, fallback=False):
    cl = random_clifford(n, seed=seed)
    qc = QuantumCircuit(n)
    qc.append(cl, range(n))
    circuit = synthesized(qc, fallback)
    if circuit is None:
        return "untouched"
    return "synthesized" if Clifford(circuit) == cl else "different"


def test_small_clifford_is_synthesized_and_equivalent():
    got = outcome(3, 1)
    assert got == "synthesized", f"The result is {got}."


def test_five_qubits_stay_untouched():
    got = outcome(5, 1)
    assert got == "untouched", f"The result is {got}."


def test_other_small_cliffords():
    for n, seed in ((2, 2), (3, 3), (2, 4)):
        got = outcome(n, seed)
        assert got == "synthesized", f"With n = {n} and seed = {seed} the result is {got}."


def test_four_qubits_untouched():
    got = outcome(4, 2)
    assert got == "untouched", f"With n = 4 the result is {got}."


def test_fallback_takes_over():
    for n in (4, 5, 6):
        got = outcome(n, 5, fallback=True)
        assert got == "synthesized", f"With n = {n} and fallback `greedy` the result is {got}."
