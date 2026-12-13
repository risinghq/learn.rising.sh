from pec_weights import pec_weights


def test_with_lam_0_05_both_equations_hold():
    a, b = pec_weights(0.05)
    assert abs(a + 3 * b - 1) < 1e-9 and abs(a - b - 1 / 0.95) < 1e-9, (
        f"With lam = 0.05 it returns a = {a:.4f} and b = {b:.4f}."
    )


def test_b_is_negative():
    a, b = pec_weights(0.05)
    assert b < 0, f"With lam = 0.05 it returns b = {b:.4f}."


def test_other_lambdas():
    for lam in (0.01, 0.1, 0.2):
        a, b = pec_weights(lam)
        assert abs(a + 3 * b - 1) < 1e-9 and abs(a - b - 1 / (1 - lam)) < 1e-9, (
            f"With lam = {lam} it returns a = {a} and b = {b}."
        )
