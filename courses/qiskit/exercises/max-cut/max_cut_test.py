from max_cut import max_cut


def test_finds_a_cut_of_four_edges():
    edges = [(0, 1), (1, 2), (2, 3), (3, 0), (0, 2)]
    got = max_cut(edges, 4)
    assert got[2] == 4 and len(got[1]) == 4, f"With edges = {edges}, `max_cut` returns {got}."


def test_triangle():
    edges = [(0, 1), (1, 2), (2, 0)]
    got = max_cut(edges, 3)
    assert got[2] == 2, f"With edges = {edges}, `max_cut` returns {got}."
