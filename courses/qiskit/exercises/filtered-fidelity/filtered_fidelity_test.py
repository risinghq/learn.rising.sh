from filtered_fidelity import fidelity

BITS = [[0, 0, 0, 0], [1, 1, 1, 1], [0, 1, 0, 1], [1, 1, 1, 1]]


def rounded(bits, mask):
    return round(float(fidelity(bits, mask)), 3)


def test_keeping_every_shot_gives_3_of_4():
    got = rounded(BITS, [True, True, True, True])
    assert got == 0.75, f"With no shot dropped, `fidelity` returns {got}."


def test_dropping_the_bad_shot():
    mask = [True, True, False, True]
    got = rounded(BITS, mask)
    assert got == 1.0, f"With the mask {mask}, `fidelity` returns {got}."


def test_denominator_is_the_kept_shots():
    mask = [True, False, True, True]
    got = rounded(BITS, mask)
    assert got == 0.667, f"With the mask {mask}, `fidelity` returns {got}."
