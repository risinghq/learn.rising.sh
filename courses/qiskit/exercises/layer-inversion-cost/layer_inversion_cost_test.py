import math

from layer_inversion_cost import layer_gamma, model, prediction


def rates():
    return [float(r) for r in model.rates]


def test_layer_gamma_is_the_cost_of_inverting_the_model():
    expected = math.exp(2 * sum(rates()))
    assert abs(layer_gamma - expected) < 1e-9, f"`layer_gamma` is {layer_gamma:.5f}."


def test_bet_matches_layer_gamma():
    real = "greater than 1" if layer_gamma > 1 else "less than 1"
    assert prediction == real, f"You bet {prediction!r}, but `layer_gamma` is {layer_gamma:.5f}."


def test_model_is_the_lesson_model():
    found = rates()
    assert sorted(found) == [0.002, 0.005, 0.01], f"The rates of `model` are {found}."
