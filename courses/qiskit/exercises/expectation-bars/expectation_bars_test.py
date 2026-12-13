import numpy as np
from qiskit import QuantumCircuit
from qiskit.quantum_info import SparsePauliOp, Statevector

from expectation_bars import expectation_values, plot_bars


def bell():
    qc = QuantumCircuit(2)
    qc.h(0)
    qc.cx(0, 1)
    return qc


def plus_zero():
    qc = QuantumCircuit(2)
    qc.h(0)
    return qc


def exact(circuit, labels):
    state = Statevector(circuit)
    return np.array([state.expectation_value(SparsePauliOp(label)).real for label in labels])


def bars(circuit, labels):
    axes = plot_bars(circuit, labels)
    heights = [patch.get_height() for patch in axes.patches]
    names = [tick.get_text() for tick in axes.get_xticklabels()]
    return names, heights


def test_bell_values():
    labels = ["ZZ", "XX", "YY", "ZI", "IZ"]
    got = np.asarray(expectation_values(bell(), labels), dtype=float)
    assert got.shape == (5,), f"The result has shape {got.shape} and should be an array of 5 values."
    assert np.allclose(got, exact(bell(), labels), atol=1e-6), (
        f"The result is {np.round(got, 2).tolist()}; expected ZZ = 1, XX = 1, YY = −1, ZI = IZ = 0."
    )


def test_one_bar_per_label_with_its_value():
    labels = ["ZZ", "XX", "YY", "ZI", "IZ"]
    names, heights = bars(bell(), labels)
    assert names == labels, f"The bars are named {names}; they should be named like the labels."
    assert np.allclose(heights, exact(bell(), labels), atol=1e-6), (
        f"The bars measure {np.round(heights, 2).tolist()}; they are not the expectation values."
    )


def test_other_circuit():
    labels = ["XI", "IX", "ZI", "ZZ"]
    got = np.asarray(expectation_values(plus_zero(), labels), dtype=float)
    ok = got.shape == (4,) and np.allclose(got, exact(plus_zero(), labels), atol=1e-6)
    assert ok, (
        f"With an H on qubit 0 and the labels {labels}, `expectation_values` returns {np.round(got, 2).tolist()}."
    )


def test_single_label():
    got = np.asarray(expectation_values(bell(), ["XX"]), dtype=float)
    assert got.shape == (1,) and np.allclose(got, [1], atol=1e-6), (
        f"With the label ['XX'], `expectation_values` returns an array of shape {got.shape} with {np.round(got, 2).tolist()}."
    )


def test_bars_for_another_circuit():
    labels = ["XI", "ZI", "IZ"]
    names, heights = bars(plus_zero(), labels)
    ok = names == labels and np.allclose(heights, exact(plus_zero(), labels), atol=1e-6)
    assert ok, (
        f"With an H on qubit 0 and the labels {labels}, `plot_bars` draws bars named {names} that measure {np.round(heights, 2).tolist()}."
    )
