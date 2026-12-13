from edge_mask import edge_mask

LINE = [(0, 1), (1, 2), (2, 3)]
MEAS = [[0, 0, 0, 0], [1, 1, 1, 1], [0, 1, 0, 0]]
PS = [[1, 1, 1, 1], [0, 0, 1, 0], [1, 0, 1, 1]]
MEAS_2 = [[0, 0, 0, 0]] * 4
PS_2 = [[1, 0, 0, 1], [0, 1, 1, 0], [1, 1, 0, 0], [0, 1, 0, 1]]


def kept(meas, meas_ps):
    mask = edge_mask(meas, meas_ps, LINE)
    return [i for i, k in enumerate(mask) if k]


def test_keeps_the_shot_if_every_edge_has_a_bit_that_passed():
    got = kept(MEAS, PS)
    assert got == [0, 1, 2], f"With meas_ps = {PS}, `edge_mask` keeps the shots {got}."


def test_drops_a_shot_with_an_edge_without_a_pass():
    got = kept(MEAS_2, PS_2)
    assert got == [1, 3], f"With meas_ps = {PS_2}, `edge_mask` keeps the shots {got}."
