import math

import pytest

from yoshida_step import yoshida_step


def oscillator_leapfrog(state, dt):
    x, v = state
    v -= 0.5 * dt * x
    x += dt * v
    v -= 0.5 * dt * x
    return x, v


def error_at_time_one(steps):
    state, dt = (1.0, 0.0), 1.0 / steps
    for _ in range(steps):
        state = yoshida_step(oscillator_leapfrog, state, dt)
    return math.hypot(state[0] - math.cos(1.0), state[1] + math.sin(1.0))


def test_the_sub_steps_add_up_to_the_full_step():
    sizes = []

    def record(state, dt):
        sizes.append(dt)
        return state

    yoshida_step(record, 0.0, 1.0)
    assert len(sizes) == 3, f"Expected three leapfrog calls, got {len(sizes)}."
    assert sum(sizes) == pytest.approx(1.0), f"The sub-steps add up to {sum(sizes)}, not 1."


def test_the_middle_sub_step_goes_backward():
    sizes = []

    def record(state, dt):
        sizes.append(dt)
        return state

    yoshida_step(record, 0.0, 1.0)
    assert sizes[0] == pytest.approx(1.3512071919596578), f"The first size is {sizes[0]}."
    assert sizes[1] == pytest.approx(-1.7024143839193153), f"The middle size is {sizes[1]}."
    assert sizes[2] == pytest.approx(sizes[0]), "The last size must equal the first."


def test_halving_the_step_divides_the_error_by_sixteen():
    ratio = error_at_time_one(10) / error_at_time_one(20)
    assert 14 < ratio < 18, f"The ratio is {ratio:.1f}. A fourth-order method gives about 16."
