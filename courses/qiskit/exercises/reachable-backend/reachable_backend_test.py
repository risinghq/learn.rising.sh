from reachable_backend import backend_reachable


def test_accepts_fake_fez():
    name = "fake_fez"
    got = backend_reachable(name)
    assert got is True, f"With name = {name!r}, `backend_reachable` returns {got}."


def test_rejects_unknown_backend():
    name = "ibm_nonexistent"
    got = backend_reachable(name)
    assert got is False, f"With name = {name!r}, `backend_reachable` returns {got}."
