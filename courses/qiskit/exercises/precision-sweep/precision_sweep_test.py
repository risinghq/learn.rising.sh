from precision_sweep import spreads


def test_quadruples_the_shots():
    precisions = (0.1, 0.05, 0.025)
    got = spreads(precisions)
    shots = [got[str(eps)][0] for eps in precisions]
    assert shots == [100, 400, 1600] and 1.7 < got["0.1"][1] / got["0.05"][1] < 2.3, (
        f"With precisions = {precisions}, `spreads` returns {got}."
    )


def test_two_precisions():
    precisions = (0.1, 0.05)
    got = spreads(precisions)
    assert got["0.05"][0] == 4 * got["0.1"][0], (
        f"With precisions = {precisions}, `spreads` returns {got}."
    )
