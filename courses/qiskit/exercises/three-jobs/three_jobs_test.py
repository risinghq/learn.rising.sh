from three_jobs import run_jobs


def test_three_jobs_with_4096_shots():
    got = run_jobs(3)
    assert got == [4096, 4096, 4096], f"With n_jobs = 3, `run_jobs` returns {got}."


def test_two_jobs():
    got = run_jobs(2)
    assert got == [4096, 4096], f"With n_jobs = 2, `run_jobs` returns {got}."
