from routing_swaps import routing_swaps

CASES = [
    (4, 2, [0, 1, 2, 3], 0),
    (4, 1, [0, 1, 3, 2], 1),
    (5, 2, [3, 2, 1, 0, 4], 3),
    (4, 2, [0, 2, 4, 6], 4),
    (6, 3, [0, 2, 4, 6, 8, 10], 11),
]


def test_counts_the_swaps():
    for n, steps, layout, swaps in CASES:
        got = routing_swaps(n, steps, layout)
        assert got == swaps, (
            f"For n = {n}, steps = {steps} and layout {layout}, `routing_swaps` returns {got}."
        )
