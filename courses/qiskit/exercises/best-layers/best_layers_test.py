from best_layers import best_k


def test_picks_layers_for_three_limits():
    limits = (10, 30, 100)
    got = {limit: best_k(limit) for limit in limits}
    assert got == {10: 0, 30: 3, 100: 5}, f"With limits = {limits}, `best_k` returns {got}."


def test_small_limit():
    limit = 1
    got = best_k(limit)
    assert got == 0, f"With limit = {limit}, `best_k` returns {got}."
