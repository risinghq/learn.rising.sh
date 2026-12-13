from portfolio_penalty import choose_portfolio


def test_chooses_exactly_two_assets():
    penalty = 1.0
    got = choose_portfolio(penalty)
    assert sum(got) == 2, f"With penalty = {penalty}, `choose_portfolio` returns {got}."


def test_stronger_penalty():
    penalty = 2.0
    got = choose_portfolio(penalty)
    assert sum(got) == 2, f"With penalty = {penalty}, `choose_portfolio` returns {got}."
