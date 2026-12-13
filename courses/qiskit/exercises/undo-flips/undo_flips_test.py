import numpy as np

from undo_flips import ghz_fraction, item, undo_flips


def test_applies_the_xor_of_measurement_flips_to_meas():
    meas = np.array([[[0, 1, 1], [1, 0, 0]]], dtype=bool)
    flips = np.array([[[1, 1, 0], [0, 0, 1]]], dtype=bool)
    got = np.asarray(undo_flips({"meas": meas, "measurement_flips.meas": flips})).astype(int).tolist()
    assert got == [[[1, 0, 1], [1, 0, 1]]], f"With 3-qubit bits it returns {got}."


def test_real_item_returns_to_ghz():
    bits = np.asarray(undo_flips(item))
    same_shape = bits.shape == item["meas"].shape
    is_xor = same_shape and bool(np.array_equal(bits, item["meas"] ^ item["measurement_flips.meas"]))
    assert same_shape, "With `item`, `undo_flips` changes the shape of the bits."
    assert is_xor, (
        f"With `item`, the fraction of 000 or 111 shots is {round(ghz_fraction(bits), 2)}, "
        "but the bits are not `meas` with the flips undone."
    )
