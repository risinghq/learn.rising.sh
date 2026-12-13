from prepare_primitive import prepare


def configured(primitive, techniques):
    try:
        p = prepare(primitive, set(techniques)).options
    except ValueError:
        return "ValueError"
    result = {
        "dd": p.dynamical_decoupling.enable,
        "twirling": p.twirling.enable_gates,
    }
    if primitive == "estimator":
        result["trex"] = p.resilience.measure_mitigation
        result["zne"] = p.resilience.zne_mitigation
    return result


def test_estimator_with_dd_twirling_trex_and_zne():
    got = configured("estimator", ["dd", "twirling", "trex", "zne"])
    assert got == {"dd": True, "twirling": True, "trex": True, "zne": True}, (
        f"With primitive = 'estimator' and all four techniques it ends up as {got}."
    )


def test_sampler_with_dd_and_twirling():
    got = configured("sampler", ["dd", "twirling"])
    assert got == {"dd": True, "twirling": True}, (
        f"With primitive = 'sampler' and techniques = {{'dd', 'twirling'}} it ends up as {got}."
    )


def test_sampler_rejects_expectation_mitigation():
    for technique in ("trex", "zne"):
        got = configured("sampler", [technique])
        assert got == "ValueError", (
            f"With primitive = 'sampler' and techniques = {{{technique!r}}} it returns {got}."
        )


def test_nothing_requested_activates_nothing():
    got = configured("estimator", [])
    assert not got["zne"] and not got["dd"] and not got["twirling"], (
        f"With primitive = 'estimator' and techniques = set() it ends up as {got}."
    )


def test_only_what_is_requested():
    got = configured("estimator", ["trex"])
    assert got["trex"] is True and not got["zne"] and not got["dd"], (
        f"With primitive = 'estimator' and techniques = {{'trex'}} it ends up as {got}."
    )
