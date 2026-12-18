from crank_nicolson import crank_nicolson_step


def close(a, b, tol=1e-6):
    return len(a) == len(b) and all(abs(x - y) < tol for x, y in zip(a, b))


def test_a_spike_at_eta_one():
    got = crank_nicolson_step([0, 0, 100, 0, 0], 1.0)
    want = [0, 28.5714286, 14.2857143, 28.5714286, 0]
    assert close(got, want), f"Expected about {want}, got {got}."


def test_the_ends_are_held_fixed():
    got = crank_nicolson_step([10, 0, 0, 0, 20], 1.0)
    want = [10, 6.0714286, 4.2857143, 11.0714286, 20]
    assert close(got, want), f"Expected about {want}, got {got}."


def test_it_stays_bounded_at_huge_eta():
    temps = [0.0] * 10 + [100.0] + [0.0] * 10
    for _ in range(50):
        temps = crank_nicolson_step(temps, 5.0)
    assert max(abs(t) for t in temps) < 1, f"Eta 5 must not blow up. Largest value {max(temps)}."


def test_it_returns_plain_floats():
    got = crank_nicolson_step([0, 0, 100, 0, 0], 1.0)
    assert all(type(x) is float for x in got), f"Return plain floats, got {got}."
