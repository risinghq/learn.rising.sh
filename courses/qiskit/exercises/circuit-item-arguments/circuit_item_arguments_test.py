from circuit_item_arguments import arguments, prediction, shape


def test_meas_has_10_configurations_by_256_shots_by_3_bits():
    assert tuple(shape) == (10, 256, 3), f"`shape` is {tuple(shape)}."


def test_bet_matches_shape():
    bet = tuple(prediction)
    assert bet == tuple(shape), f"You bet {bet}, but `shape` is {tuple(shape)}."


def test_two_parameters_per_configuration():
    got = tuple(arguments.shape)
    assert got == (10, 2), f"`arguments` has shape {got}."
