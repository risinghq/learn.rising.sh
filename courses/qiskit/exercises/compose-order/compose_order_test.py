import numpy as np
from qiskit.quantum_info import Operator, Pauli

from compose_order import order, result


def test_bet_is_the_product_compose_computes():
    x, z = Pauli("X").to_matrix(), Pauli("Z").to_matrix()
    product = {"XZ": x @ z, "ZX": z @ x}.get(order)
    assert product is not None, 'Write "XZ" or "ZX" in `order`.'
    assert np.allclose(result.data, product), (
        "Your bet does not match `result`. `A.compose(B)` applies `A` first; the product is written right to left."
    )


def test_same_composition():
    lesson = Operator(Pauli("X")).compose(Operator(Pauli("Z")))
    assert result == lesson, (
        f"`result` is now {np.round(result.data, 2).tolist()}; the composition from the lesson changed."
    )
