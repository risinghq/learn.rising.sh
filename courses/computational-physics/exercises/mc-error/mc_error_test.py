from pytest import approx

from mc_error import integral_with_error


def test_estimate_and_error_on_the_unit_interval():
    est, err = integral_with_error(lambda x: x, 0, 1, [0.2, 0.4, 0.6, 0.8])
    assert est == approx(0.5), f"Expected estimate 0.5, got {est}."
    assert err == approx(0.1290994, rel=1e-5), f"Expected error 0.1290994, got {err}."


def test_the_error_scales_with_the_width():
    est, err = integral_with_error(lambda x: x, 0, 2, [0.2, 0.4, 0.6, 0.8])
    assert est == approx(2.0), f"Expected estimate 2.0, got {est}."
    assert err == approx(0.5163978, rel=1e-5), f"Expected error 0.5163978, got {err}."


def test_a_constant_has_no_error():
    est, err = integral_with_error(lambda x: 4, 0, 1, [0.1, 0.5, 0.7])
    assert est == approx(4.0) and err == approx(0.0), f"Expected (4.0, 0.0), got {(est, err)}."
