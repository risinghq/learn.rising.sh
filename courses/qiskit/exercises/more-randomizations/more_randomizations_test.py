from more_randomizations import twirl_shape


def test_meas_has_20_randomizations_by_10_configurations_by_256_shots_by_3_bits():
    assert tuple(twirl_shape) == (20, 10, 256, 3), f"`twirl_shape` is {tuple(twirl_shape)}."


def test_configurations_kept():
    got = tuple(twirl_shape)
    assert got[1:] == (10, 256, 3), (
        f"`twirl_shape` is {got}: the configurations and the shots must stay the same."
    )
