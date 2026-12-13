from noise_mitigation import mitigated, unmitigated


def test_mitigation_brings_zz_closer_to_1():
    plain, better = round(unmitigated, 3), round(mitigated, 3)
    assert abs(1 - better) < abs(1 - plain) - 0.02, (
        f"`ev_zz(False)` gives {plain} and `ev_zz(True)` gives {better}: the mitigated value is not better. "
        "Did you set `measure_mitigation` according to `mitigate`?"
    )


def test_false_keeps_the_noise():
    plain = round(unmitigated, 3)
    assert plain < 0.92, f"`ev_zz(False)` returns {plain}: without mitigation you should see the fake backend's noise."


def test_true_returns_a_float():
    assert isinstance(mitigated, float) and 0.9 < mitigated < 1.1, (
        f"`ev_zz(True)` returns {mitigated!r}: it must be a number close to 1."
    )
