from bell_six_observables import prediction, values

LABELS = ["IZ", "IX", "ZI", "XI", "ZZ", "XX"]


def test_six_values():
    assert sorted(values) == sorted(LABELS), f"`values` has the labels {sorted(values)}."


def test_bet_matches_what_the_estimator_measures():
    assert values, "First fill `values` with the Estimator result."
    near_one = sorted(k for k, v in values.items() if v > 0.5)
    assert sorted(prediction) == near_one, (
        f"You bet on {sorted(prediction)}, but the Estimator measures near 1 only {near_one}."
    )


def test_single_qubits_are_near_zero():
    for label in ("IZ", "IX", "ZI", "XI"):
        value = values[label]
        assert abs(value) < 0.15, f"In `values`, {label} is {value}."


def test_correlations_are_near_one():
    for label in ("ZZ", "XX"):
        value = values[label]
        assert value > 0.8, f"In `values`, {label} is {value}."
