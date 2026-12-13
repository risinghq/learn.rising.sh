from two_backends import compare_backends


def test_compares_statevector_and_fake():
    got = compare_backends(3)
    assert got[0] == 4 and abs(got[1] - 1) < 1e-9 and 0 < got[2] < 0.25, (
        f"With t_steps = 3, `compare_backends` returns {got}."
    )


def test_one_step():
    got = compare_backends(1)
    assert got[0] == 2 and abs(got[1] - 1) < 1e-9, (
        f"With t_steps = 1, `compare_backends` returns {got}."
    )
