from split_by_precision import split

CASES = {
    "A, B, C": [("A", 0.01), ("B", 0.05), ("C", 0.01)],
    "P, Q, R, S, T": [("P", 0.1), ("Q", 0.1), ("R", 0.5), ("S", 0.2), ("T", 0.5)],
}


def test_a_and_c_share_a_precision_and_form_one_job():
    got = split(CASES["A, B, C"])
    assert got == [["A", "C"], ["B"]], f"With the PUBs {CASES['A, B, C']}, `split` returns {got}."


def test_order_of_first_appearance():
    got = split(CASES["P, Q, R, S, T"])
    assert got == [["P", "Q"], ["R", "T"], ["S"]], (
        f"With the PUBs {CASES['P, Q, R, S, T']}, `split` returns {got}."
    )
