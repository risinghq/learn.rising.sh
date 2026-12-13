from adjust_precision import error_zz


def test_standard_error_of_zz_is_below_0_008():
    assert error_zz < 0.008, f"`error_zz` is {error_zz:.4f}."


def test_not_more_precision_than_needed():
    assert error_zz > 0.003, (
        f"`error_zz` is {round(error_zz, 4)}: the job asks for much more QPU time than needed."
    )
