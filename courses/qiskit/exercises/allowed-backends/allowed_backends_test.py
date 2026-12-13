from allowed_backends import allowed_backends


def test_any_allows_every_backend_of_the_plan():
    backends = ["ANY"]
    got = allowed_backends(backends)
    assert got == ["ibm_fez", "ibm_torino"], (
        f"With backends = {backends}, `allowed_backends` returns {got}."
    )


def test_empty_list_allows_none():
    backends = []
    got = allowed_backends(backends)
    assert got == [], f"With backends = {backends}, `allowed_backends` returns {got}."


def test_explicit_backend_outside_the_plan_list():
    backends = ["ibm_kingston", "ibm_fez"]
    got = allowed_backends(backends)
    assert got == ["ibm_kingston", "ibm_fez"], (
        f"With backends = {backends}, `allowed_backends` returns {got}."
    )
