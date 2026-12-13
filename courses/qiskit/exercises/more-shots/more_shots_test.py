from more_shots import measure_zz, shots


def test_error_of_zz_is_below_0_004():
    _, error = measure_zz(shots)
    assert error < 0.004, f"With `shots` = {shots} the error of ⟨ZZ⟩ is {error:.4f}."


def test_no_more_shots_than_needed():
    assert shots <= 60_000, f"With `shots` = {shots} you ask for much more QPU time than needed."
