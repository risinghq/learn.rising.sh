from result_shapes import pairwise, prediction, product


def shapes(first, second):
    return [list(first.shape), list(second.shape)]


def test_bet_is_the_shapes_of_pairwise_and_product():
    try:
        got = [list(s) for s in prediction]
    except TypeError:
        got = None
    assert got == shapes(pairwise, product), (
        f"Your bet {prediction!r} does not match the shapes of `evs`. Broadcasting pairs the axes "
        "from the last one: (5,) with (5,) pairs one to one, and (4, 1) with (1, 6) grows to one axis of each size."
    )


def test_same_sweeps():
    got = shapes(pairwise, product)
    assert got == [[5], [4, 6]], f"`pairwise` and `product` now have the shapes {got}; the sweeps of the lesson changed."
