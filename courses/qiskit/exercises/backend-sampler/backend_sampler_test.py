from backend_sampler import backend, backend_counts, sampler


def test_sampler_is_a_backend_sampler():
    got = type(sampler).__name__
    assert got == "BackendSamplerV2", f"`sampler` is a {got}; it must be `BackendSamplerV2(backend=backend)`."


def test_backend_leaves_almost_all_shots_in_00_and_11():
    total = sum(backend_counts.values())
    good = backend_counts.get("00", 0) + backend_counts.get("11", 0)
    assert total == 1024 and good > 0.9 * total, f"Only {good} of {total} shots are `00` or `11`."


def test_sampler_wraps_the_backend():
    wrapped = getattr(getattr(sampler, "backend", None), "name", None)
    assert wrapped == backend.name, f"`sampler` wraps the backend {wrapped!r} and `backend` is {backend.name!r}."


def test_same_number_of_shots():
    total = sum(backend_counts.values())
    assert total == 1024, f"`backend_counts` adds up to {total} shots."
