from trex_and_zne import estimator, options


def factors_of(r):
    f = r.zne.noise_factors
    return [float(x) for x in f] if isinstance(f, (list, tuple)) else None


def resilience():
    r = options.resilience
    return {
        "level": options.resilience_level,
        "trex": r.measure_mitigation,
        "zne": r.zne_mitigation,
        "factors": factors_of(r),
    }


def estimator_resilience():
    r = estimator.options.resilience
    return {
        "trex": r.measure_mitigation,
        "zne": r.zne_mitigation,
        "factors": factors_of(r),
    }


def test_trex_and_zne_are_on():
    r = resilience()
    assert r["trex"] is True and r["zne"] is True, f"TREX is {r['trex']} and ZNE is {r['zne']}."


def test_noise_factors_are_1_3_and_5():
    r = resilience()
    assert r["factors"] == [1.0, 3.0, 5.0], f"`zne.noise_factors` is {r['factors']}."


def test_base_level_stays_zero():
    r = resilience()
    assert r["level"] == 0, (
        f"`options.resilience_level` is {r['level']}: the options are turned on over the base level."
    )


def test_options_belong_to_the_estimator():
    r = estimator_resilience()
    assert r == {"trex": True, "zne": True, "factors": [1.0, 3.0, 5.0]}, (
        f"The options of `estimator` end up as {r}."
    )
