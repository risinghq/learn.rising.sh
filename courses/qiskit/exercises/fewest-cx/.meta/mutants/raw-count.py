from qiskit import transpile
from qiskit.synthesis import (
    synth_clifford_ag,
    synth_clifford_bm,
    synth_clifford_greedy,
    synth_clifford_layers,
)


def lowered_cx(circuit):
    return (
        transpile(circuit, basis_gates=["cx", "u"], optimization_level=0).count_ops().get("cx", 0)
    )


def fewest_cx(clifford):
    methods = [synth_clifford_ag, synth_clifford_greedy, synth_clifford_layers]
    if clifford.num_qubits <= 3:
        methods.append(synth_clifford_bm)
    return min((method(clifford) for method in methods), key=lambda c: c.count_ops().get("cx", 0))
