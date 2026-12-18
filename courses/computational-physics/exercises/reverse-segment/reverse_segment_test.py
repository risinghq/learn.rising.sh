from reverse_segment import reverse_segment

SQUARE = [(0, 0), (1, 0), (1, 1), (0, 1)]
BOWTIE = [0, 2, 1, 3]
CLEAN = [0, 1, 2, 3]


def test_an_uncrossing_move_is_always_accepted():
    got = reverse_segment(SQUARE, BOWTIE, 1, 2, 0.01, 0.99)
    assert got == [0, 1, 2, 3], f"Expected [0, 1, 2, 3], got {got}."


def test_a_longer_tour_is_rejected_when_cold():
    got = reverse_segment(SQUARE, CLEAN, 1, 2, 0.01, 0.5)
    assert got == CLEAN, f"Expected {CLEAN}, got {got}."


def test_a_hot_system_accepts_a_longer_tour():
    got = reverse_segment(SQUARE, CLEAN, 1, 2, 100, 0.5)
    assert got == [0, 2, 1, 3], f"Expected [0, 2, 1, 3], got {got}."


def test_the_edge_that_wraps_around_counts():
    got = reverse_segment(SQUARE, [0, 1, 3, 2], 2, 3, 0.01, 0.99)
    assert got == [0, 1, 2, 3], f"Expected [0, 1, 2, 3], got {got}."


def test_the_input_is_not_changed():
    tour = [0, 2, 1, 3]
    reverse_segment(SQUARE, tour, 1, 2, 0.01, 0.99)
    assert tour == [0, 2, 1, 3], f"The input changed to {tour}."
