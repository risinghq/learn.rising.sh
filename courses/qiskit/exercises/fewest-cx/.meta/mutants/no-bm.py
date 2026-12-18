from qiskit import transpile
from qiskit.synthesis import (
    synth_clifford_ag,
    synth_clifford_greedy,
    synth_clifford_layers,
)


def lowered_cx(circuit):
    return (
        transpile(circuit, basis_gates=["cx", "u"], optimization_level=0).count_ops().get("cx", 0)
    )


def fewest_cx(clifford):
    methods = [synth_clifford_ag, synth_clifford_greedy, synth_clifford_layers]
    return min((method(clifford) for method in methods), key=lowered_cx)
