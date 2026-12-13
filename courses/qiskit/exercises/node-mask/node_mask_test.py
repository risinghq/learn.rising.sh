from node_mask import node_mask

MEAS = [[0, 0, 0, 0], [1, 1, 1, 1], [0, 1, 0, 0]]
PS = [[1, 1, 1, 1], [0, 0, 1, 0], [1, 0, 1, 1]]
MEAS_2 = [[0, 1], [1, 0]]
PS_2 = [[0, 1], [1, 1]]


def kept(meas, meas_ps):
    mask = node_mask(meas, meas_ps)
    return [i for i, k in enumerate(mask) if k]


def test_keeps_the_shots_whose_four_bits_passed():
    got = kept(MEAS, PS)
    assert got == [0, 2], f"With meas_ps = {PS}, `node_mask` keeps the shots {got}."


def test_none_passes():
    got = kept(MEAS_2, PS_2)
    assert got == [], f"With meas_ps = {PS_2}, `node_mask` keeps the shots {got}."
