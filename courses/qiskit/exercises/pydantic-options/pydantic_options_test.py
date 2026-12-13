from pydantic_options import options_as_dict


def summary(shots):
    got = options_as_dict(shots)
    if not isinstance(got, dict):
        return f"a {type(got).__name__}"
    return f"a dict with default_shots = {got.get('default_shots')}"


def keys():
    got = options_as_dict(10)
    return sorted(got) if isinstance(got, dict) else f"a {type(got).__name__}"


def test_returns_a_dict_with_default_shots():
    got = summary(2000)
    assert got == "a dict with default_shots = 2000", f"`options_as_dict(2000)` returns {got}."


def test_other_shots():
    got = summary(512)
    assert got == "a dict with default_shots = 512", f"`options_as_dict(512)` returns {got}."


def test_all_the_options():
    got = keys()
    assert "resilience" in got and "twirling" in got, (
        f"`options_as_dict(10)` returns the keys {got}."
    )
