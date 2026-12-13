import math

from amplify_noise import amplify, model


def amplified(factor):
    original = [float(r) for r in model.rates]
    new = amplify(model, factor)
    return original, [float(r) for r in new.rates], float(new.inverse().gamma())


def test_factor_3_triples_the_rates_and_cubes_gamma():
    original, rates, gamma = amplified(3)
    assert all(math.isclose(t, 3 * o) for t, o in zip(rates, original, strict=True)), (
        f"With factor = 3 the rates come out {rates}."
    )
    assert math.isclose(gamma, math.exp(2 * sum(original)) ** 3), (
        f"With factor = 3, γ is {gamma:.5f}."
    )


def test_other_factors():
    for factor in (1, 2, 0.5):
        original, rates, _ = amplified(factor)
        assert all(math.isclose(t, factor * o) for t, o in zip(rates, original, strict=True)), (
            f"With factor = {factor} the rates come out {rates}."
        )


def test_original_model_is_not_changed():
    original, *_ = amplified(3)
    again, *_ = amplified(3)
    assert original == again, f"After amplifying with factor = 3, the rates of `model` are {again}."
