from segments import segments


def test_half_overlap():
    got = segments(list(range(10)), 4, 2)
    want = [[0, 1, 2, 3], [2, 3, 4, 5], [4, 5, 6, 7], [6, 7, 8, 9]]
    assert got == want, f"Half-overlapping pieces of ten samples, got {got!r}."


def test_no_overlap_when_hop_equals_size():
    got = segments(list(range(8)), 4, 4)
    assert got == [[0, 1, 2, 3], [4, 5, 6, 7]], (
        f"Hop equal to size gives separate pieces, got {got!r}."
    )


def test_a_partial_piece_is_dropped():
    got = segments(list(range(9)), 4, 4)
    assert got == [[0, 1, 2, 3], [4, 5, 6, 7]], f"The ninth sample has no whole piece, got {got!r}."


def test_the_last_whole_piece_is_kept():
    got = segments(list(range(7)), 4, 3)
    assert got == [[0, 1, 2, 3], [3, 4, 5, 6]], (
        f"A piece ending on the last sample counts, got {got!r}."
    )


def test_a_short_record_gives_nothing():
    assert segments([1, 2, 3], 4, 2) == [], "Three samples cannot fill a piece of four."


def test_a_record_of_one_piece():
    assert segments([1, 2, 3, 4], 4, 1) == [[1, 2, 3, 4]], (
        "A record the size of a piece gives that piece once."
    )


def test_the_count_for_a_long_record():
    got = len(segments(list(range(8000)), 1000, 500))
    assert got == 15, f"Eight thousand samples, pieces of 1000, hop 500: 15 pieces, got {got}."
