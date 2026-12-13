import functools

from ghz_correlations import correlations


@functools.cache
def cached(n):
    return correlations(n)


def expected_labels(n):
    return ["I" * (n - 1 - i) + "Z" + "I" * (i - 1) + "Z" for i in range(1, n)]


def test_five_qubits_give_four_correlations_near_1():
    got = cached(5)
    assert len(got) == 4, f"With n = 5 it returns {len(got)} correlations: {got}."
    low = {label: v for label, v in got.items() if not 0.6 < v < 1.05}
    assert not low, f"With n = 5 it returns {got}: {sorted(low)} are far from 1."


def test_labels_put_z_on_qubit_0_and_i():
    for n in (5, 3):
        labels = list(cached(n))
        assert labels == expected_labels(n), f"With n = {n} the labels are {labels}."
