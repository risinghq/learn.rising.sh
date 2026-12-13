import numpy as np

from circuits import state

from shallower_ghz import ghz6


def test_prepares_the_same_6_qubit_ghz_state():
    ghz = np.zeros(2**6)
    ghz[0] = ghz[-1] = 1 / np.sqrt(2)
    assert ghz6.num_qubits == 6, f"The circuit has {ghz6.num_qubits} qubits and it must have 6."
    assert state(ghz6).equiv(ghz), "The state is no longer the 6-qubit GHZ."


def test_depth_is_4_or_less():
    depth = ghz6.depth()
    assert depth <= 4, f"The depth is {depth}. Aim for 4 or less."


def test_only_one_and_two_qubit_gates():
    wide = [inst.operation.name for inst in ghz6.data if len(inst.qubits) > 2]
    assert not wide, f"`ghz6` contains the gates {wide}."
