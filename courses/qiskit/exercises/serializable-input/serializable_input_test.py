from serializable_input import arguments


def test_passes_the_backend_name():
    circuits = ["circuit-1"]
    got = arguments(circuits)
    assert got["backend_name"] == "fake_fez", f"With circuits = {circuits}, `arguments` returns {got}."


def test_keeps_circuits():
    circuits = ["a", "b"]
    got = arguments(circuits)
    assert got["circuits"] == circuits and got["optimization_level"] == 3, (
        f"With circuits = {circuits}, `arguments` returns {got}."
    )
