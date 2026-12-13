from operator_budget import terms_with_budget


def test_respects_a_limit_of_100_terms():
    got = terms_with_budget(100)
    assert got[0] <= 100 and got[1] < 9 and abs(got[2]) <= 1, f"With limit = 100, `terms_with_budget` returns {got}."


def test_thirty_terms():
    got = terms_with_budget(30)
    assert got[0] <= 30 and got[1] < 12 and abs(got[2]) <= 1, f"With limit = 30, `terms_with_budget` returns {got}."
