from qiskit import transpile
from qiskit.synthesis import (
    synth_clifford_ag,
    synth_clifford_bm,
    synth_clifford_greedy,
    synth_clifford_layers,
)


def fewest_cx(clifford):
    # TODO: try every method and keep the circuit with the fewest lowered CNOTs
    return synth_clifford_greedy(clifford)
