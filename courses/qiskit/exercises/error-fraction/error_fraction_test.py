from error_fraction import error_2, error_5, error_fraction


def test_manual_counts_give_0_2():
    got = error_fraction({"000": 50, "111": 30, "001": 15, "110": 5})
    assert abs(got - 0.2) < 1e-9, f"With counts = {{'000': 50, '111': 30, '001': 15, '110': 5}} it returns {got}."


def test_clean_counts_give_0():
    got = error_fraction({"00": 10, "11": 10})
    assert got == 0, f"With counts = {{'00': 10, '11': 10}} it returns {got}."


def test_all_wrong():
    got = error_fraction({"01": 3, "10": 2})
    assert abs(got - 1) < 1e-9, f"With counts = {{'01': 3, '10': 2}} it returns {got}."


def test_noise_grows_with_size():
    assert error_5 > error_2, f"`error_2` is {round(error_2, 3)} and `error_5` is {round(error_5, 3)}."
