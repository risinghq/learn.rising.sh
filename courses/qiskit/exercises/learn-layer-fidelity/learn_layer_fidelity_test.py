import math

import numpy as np
from qiskit.quantum_info import QubitSparsePauli

from learn_layer_fidelity import learn_fidelity, learned_f, learned_model, measured, rate


def test_learn_fidelity_recovers_f():
    expected = (1 - 0.03) ** 2
    assert abs(learned_f - expected) < 1e-6, (
        f"`learned_f` is {learned_f:.5f}, with measured = {np.round(measured, 4).tolist()}."
    )


def test_model_with_your_rate_reproduces_that_fidelity_for_zz():
    got = float(learned_model.pauli_fidelity(QubitSparsePauli.from_label("ZZ")))
    assert abs(got - learned_f) < 1e-6, (
        f"With `rate` = {rate:.5f} the fidelity of ZZ in the model is {got:.5f}, and `learned_f` is {learned_f:.5f}."
    )


def test_fit_uses_every_point():
    ds, values = [1, 2, 3, 6], [0.95, 0.90, 0.84, 0.60]
    slope, _ = np.polyfit(ds, np.log(values), 1)
    got = learn_fidelity(ds, values)
    assert math.isclose(got, float(np.exp(slope)), abs_tol=1e-6), (
        f"With ds = {ds} and values = {values} it returns f = {round(got, 5)}."
    )
