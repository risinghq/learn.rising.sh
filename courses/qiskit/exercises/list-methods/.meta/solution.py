from qiskit.transpiler.passes.synthesis.plugin import (
    high_level_synthesis_plugin_names,
    unitary_synthesis_plugin_names,
)
from qiskit.transpiler.preset_passmanagers.plugin import list_stage_plugins

clifford_methods = high_level_synthesis_plugin_names("clifford")
unitary_methods = unitary_synthesis_plugin_names()
routing_methods = list_stage_plugins("routing")

print("clifford:", clifford_methods)
print("unitary:", unitary_methods)
print("routing: ", routing_methods)
