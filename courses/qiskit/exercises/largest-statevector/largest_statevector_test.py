from largest_statevector import largest_statevector


def check(memory, want):
    got = largest_statevector(memory)
    assert got == want, f"With memory = {memory}, `largest_statevector` returns {got}."


def test_exact_fit():
    check(32, 1)
    check(16 * 2**30, 30)


def test_one_byte_short():
    check(16 * 2**30 - 1, 29)


def test_memory_between_two_sizes():
    check(16_000_000_000, 29)
    check(100, 2)
