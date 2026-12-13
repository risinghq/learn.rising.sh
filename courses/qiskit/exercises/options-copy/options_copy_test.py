from options_copy import est, isa_bell, zz


def test_est_uses_5000_shots():
    n = est.options.default_shots
    assert n == 5000, f"`est` uses {n} shots."


def test_job_runs_with_them():
    n = est.run([(isa_bell, zz)]).result().metadata["shots"]
    assert n == 5000, f"A job of `est` runs {n} shots."
