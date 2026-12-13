from run_function import run_function


def test_runs_a_circuit_function():
    got = run_function("fake_fez")
    assert got == {
        "kind": "circuit",
        "states": ["QUEUED", "INITIALIZING", "RUNNING", "DONE"],
        "value": 1.0,
    }, f"With backend_name = 'fake_fez', `run_function` returns {got}."


def test_other_backend():
    got = run_function("fake_brisbane")
    assert got["states"][-1] == "DONE" and got["value"] == 1.0, (
        f"With backend_name = 'fake_brisbane', `run_function` returns {got}."
    )
