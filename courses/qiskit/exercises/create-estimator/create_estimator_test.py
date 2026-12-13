from create_estimator import create_estimator


def options(profile):
    o = create_estimator(profile).options
    return dict(
        resilience=o.resilience_level,
        decoupling=bool(o.dynamical_decoupling.enable),
        sequence=o.dynamical_decoupling.sequence_type,
        gates=bool(o.twirling.enable_gates),
        measurements=bool(o.twirling.enable_measure),
        shots=o.default_shots,
    )


def test_raw_profile_corrects_nothing():
    o = options("raw")
    clean = o["resilience"] == 0 and not (o["decoupling"] or o["gates"] or o["measurements"])
    assert clean, f"With profile = 'raw' the options are {o}."


def test_protected_profile_uses_xy4_and_twirls_gates_and_measurements():
    o = options("protected")
    protected = o["decoupling"] and o["sequence"] == "XY4" and o["gates"] and o["measurements"]
    assert protected, f"With profile = 'protected' the options are {o}."


def test_shots_are_kept():
    for profile in ("raw", "protected"):
        shots = options(profile)["shots"]
        assert shots == 4000, f"With profile = {profile!r} `default_shots` is {shots}."
