import option_four_ways
from option_four_ways import prediction, untouched

WAYS = ["by_class", "by_dict", "by_attribute", "by_update"]


def options(name):
    o = getattr(option_four_ways, name).options
    return dict(precision=o.default_precision, shots=o.default_shots, resilience=o.resilience_level)


def test_all_four_ways_set_default_precision_to_0_02():
    for name in WAYS:
        precision = options(name)["precision"]
        assert precision == 0.02, f"In `{name}`, `default_precision` is {precision}."


def test_bet_matches_the_default_value():
    real = untouched.options.default_precision
    assert isinstance(prediction, (int, float)) and abs(prediction - real) < 1e-4, (
        f"You bet {prediction}, but `default_precision` of `untouched` is {real}."
    )


def test_only_the_precision_changes():
    for name in WAYS:
        o = options(name)
        assert (o["shots"], o["resilience"]) == (None, 1), (
            f"In `{name}`, `default_shots` is {o['shots']} and `resilience_level` is {o['resilience']}."
        )
