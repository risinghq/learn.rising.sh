from qiskit.primitives import StatevectorSampler

from four_pubs import errors_by_shots


class CountingSampler:
    def __init__(self, seed):
        self.inner = StatevectorSampler(seed=seed)
        self.calls = 0
        self.shots = []

    def run(self, pubs, *, shots=None):
        self.calls += 1
        self.shots += [pub[2] if isinstance(pub, tuple) and len(pub) > 2 else None for pub in pubs]
        return self.inner.run(pubs, shots=shots)


def run_with(shots, seed):
    sampler = CountingSampler(seed)
    errors = errors_by_shots(sampler, shots)
    return {"errors": [float(e) for e in errors], "calls": sampler.calls, "shots": sampler.shots}


def test_four_errors_with_100_to_100000_shots():
    shots = [100, 1000, 10_000, 100_000]
    got = run_with(shots, 11)["errors"]
    assert len(got) == 4 and got[-1] < 0.005, f"With shots = {shots}, `errors_by_shots` returns {[round(e, 4) for e in got]}."


def test_one_call():
    shots = [50, 500, 5000]
    got = run_with(shots, 4)
    assert got["calls"] == 1, f"With shots = {shots}, `errors_by_shots` calls `run` {got['calls']} times."


def test_shots_of_each_pub():
    shots = [50, 500, 5000]
    got = run_with(shots, 4)["shots"]
    assert got == shots, f"With shots = {shots}, the PUBs ask for the shots {got}."


def test_absolute_errors():
    shots = [40_000, 160_000]
    got = run_with(shots, 6)["errors"]
    assert len(got) == 2 and all(0 <= e < 0.012 for e in got), f"With shots = {shots}, `errors_by_shots` returns {[round(e, 4) for e in got]}."
