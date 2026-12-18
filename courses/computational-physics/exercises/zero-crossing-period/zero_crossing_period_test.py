import math

from zero_crossing_period import zero_crossing_period


def sine(period, samples, dt, phase=0.0):
    times = [i * dt for i in range(samples)]
    return times, [math.sin(2 * math.pi * t / period + phase) for t in times]


def test_a_coarse_sine_gives_its_period_to_interpolation_accuracy():
    times, values = sine(2.0, 200, 0.1)
    assert abs(zero_crossing_period(times, values) - 2.0) < 1e-2


def test_the_crossing_is_placed_between_samples_not_on_one():
    times, values = [0.0, 1.0, 2.0, 3.0, 4.0], [-1.0, 3.0, -1.0, -3.0, 1.0]
    assert abs(zero_crossing_period(times, values) - 3.5) < 1e-9


def test_only_upward_crossings_count():
    times = [0.0, 1.0, 2.0, 3.0, 4.0, 5.0, 6.0]
    values = [-1.0, 1.0, -1.0, 1.0, -1.0, 1.0, -1.0]
    assert zero_crossing_period(times, values) == 2.0


def test_uneven_sample_times_are_used():
    times, values = [0.0, 0.5, 2.0, 2.5, 5.0, 5.5], [-1.0, 1.0, -1.0, 1.0, -1.0, 1.0]
    assert abs(zero_crossing_period(times, values) - 2.5) < 1e-9


def test_one_crossing_is_not_a_period():
    times, values = [0.0, 1.0, 2.0], [-1.0, 1.0, 2.0]
    assert zero_crossing_period(times, values) is None


def test_the_amplitude_does_not_matter():
    times, values = sine(3.0, 300, 0.1, phase=0.4)
    big = [10 * v for v in values]
    assert abs(zero_crossing_period(times, big) - zero_crossing_period(times, values)) < 1e-9
