from qiskit.transpiler.passes.synthesis.plugin import (
    high_level_synthesis_plugin_names,
    unitary_synthesis_plugin_names,
)
from qiskit.transpiler.preset_passmanagers.plugin import list_stage_plugins

clifford_methods = []  # TODO: the methods to synthesize a Clifford
unitary_methods = []  # TODO: the methods to synthesize a unitary
routing_methods = []  # TODO: the methods for routing

print("clifford:", clifford_methods)
print("unitary:", unitary_methods)
print("routing: ", routing_methods)
