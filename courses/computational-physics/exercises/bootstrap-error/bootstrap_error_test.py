import numpy as np

from bootstrap_error import bootstrap_error

DATA = np.random.default_rng(12).normal(5.0, 2.0, 100)


def test_the_error_of_a_mean_is_about_s_over_root_n():
    got = bootstrap_error(DATA, np.mean, n_boot=2000)
    expected = DATA.std(ddof=1) / np.sqrt(len(DATA))
    assert abs(got - expected) < 0.15 * expected, (
        "The bootstrap error of a mean is close to s / sqrt(n)."
    )


def test_constant_data_has_no_error():
    assert bootstrap_error(np.full(20, 3.0), np.mean) == 0.0, "Every resample is the same."


def test_a_single_point_statistic_has_the_spread_of_the_data():
    got = bootstrap_error(DATA, lambda d: float(d[0]), n_boot=2000)
    assert abs(got - DATA.std()) < 0.15 * DATA.std(), "Use stat on each resample, whatever stat is."


def test_median_error_is_larger_than_mean_error():
    mean_err = bootstrap_error(DATA, np.mean, n_boot=2000)
    median_err = bootstrap_error(DATA, np.median, n_boot=2000)
    assert median_err > mean_err, "For Gaussian data the median is noisier than the mean."


def test_the_same_seed_gives_the_same_answer():
    a = bootstrap_error(DATA, np.mean, n_boot=300, seed=5)
    b = bootstrap_error(DATA, np.mean, n_boot=300, seed=5)
    c = bootstrap_error(DATA, np.mean, n_boot=300, seed=6)
    assert a == b and a != c, "The seed picks the resamples."


def test_more_data_gives_a_smaller_error():
    small = bootstrap_error(DATA[:25], np.mean, n_boot=1500)
    large = bootstrap_error(DATA, np.mean, n_boot=1500)
    assert large < small, "Four times the data halves the error of a mean."


def test_data_is_left_alone():
    d = DATA.copy()
    bootstrap_error(d, np.mean, n_boot=50)
    assert np.array_equal(d, DATA), "Do not sort or shuffle the input."
