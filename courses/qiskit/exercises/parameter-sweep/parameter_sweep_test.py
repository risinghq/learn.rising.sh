import numpy as np

from parameter_sweep import evs, prediction


def test_evs_has_3_observables_by_100_parameter_sets():
    shape = tuple(evs.shape)
    assert shape == (3, 100), f"`evs` has shape {shape}."


def test_bet_matches_the_shape_of_evs():
    shape = tuple(evs.shape)
    bet = tuple(prediction)
    assert bet == shape, f"You bet {bet}, but `evs` has shape {shape}."


def test_first_observable_is_the_mixture():
    assert evs.shape == (3, 100), f"`evs` has shape {evs.shape}."
    worst = float(np.max(np.abs(evs[0] - 0.5 * evs[1] - 0.5 * evs[2])))
    assert worst < 0.4, f"In `evs`, the first observable is up to {worst:.2f} away from the mixture of the other two."
