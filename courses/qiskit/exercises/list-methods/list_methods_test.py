from qiskit.transpiler.passes.synthesis.plugin import (
    high_level_synthesis_plugin_names,
    unitary_synthesis_plugin_names,
)
from qiskit.transpiler.preset_passmanagers.plugin import list_stage_plugins

from list_methods import clifford_methods, routing_methods, unitary_methods


def names(value):
    return sorted(value) if isinstance(value, (list, tuple, set)) else value


def test_clifford_methods():
    got = names(clifford_methods)
    assert got == sorted(high_level_synthesis_plugin_names("clifford")), f"`clifford_methods` is {got}."


def test_unitary_methods():
    got = names(unitary_methods)
    assert got == sorted(unitary_synthesis_plugin_names()), f"`unitary_methods` is {got}."


def test_routing_methods():
    got = names(routing_methods)
    assert got == sorted(list_stage_plugins("routing")), f"`routing_methods` is {got}."
