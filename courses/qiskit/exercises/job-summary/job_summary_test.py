from job_summary import Job, summary


def test_summarizes_a_finished_job():
    error = False
    got = summary(Job(error=error))
    assert got == {
        "states": ["QUEUED", "INITIALIZING", "RUNNING", "DONE"],
        "runtime_jobs": ["runtime-1"],
        "iterations": "iteration 1: expectation values computed",
        "error": None,
    }, f"With error = {error}, `summary` returns {got}."


def test_error_job():
    error = True
    got = summary(Job(error=error))
    assert got["states"][-1] == "ERROR" and got["error"], f"With error = {error}, `summary` returns {got}."
