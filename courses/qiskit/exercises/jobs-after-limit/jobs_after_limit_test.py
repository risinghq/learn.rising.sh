from jobs_after_limit import after_reaching

EXAMPLE = [
    {"id": "a", "state": "running"},
    {"id": "b", "state": "pending"},
    {"id": "c", "state": "pending"},
]


def test_with_a_limit_the_pending_jobs_wait_and_none_is_cancelled():
    is_limit = True
    got = after_reaching(EXAMPLE, is_limit)
    expected = [
        {"id": "a", "state": "running", "priority": "normal"},
        {"id": "b", "state": "waiting for time", "priority": "normal"},
        {"id": "c", "state": "waiting for time", "priority": "normal"},
    ]
    assert got == expected, (
        f"With the jobs a, b and c (a running) and is_limit = {is_limit}, `after_reaching` returns {got}."
    )


def test_allocation_only():
    is_limit = False
    got = after_reaching(EXAMPLE, is_limit)
    expected = [
        {"id": "a", "state": "running", "priority": "normal"},
        {"id": "b", "state": "queued", "priority": "low"},
        {"id": "c", "state": "queued", "priority": "low"},
    ]
    assert got == expected, (
        f"With the jobs a, b and c (a running) and is_limit = {is_limit}, `after_reaching` returns {got}."
    )


def test_running_jobs_keep_normal_priority():
    jobs = [{"id": "x", "state": "running"}, {"id": "y", "state": "running"}]
    for is_limit in (True, False):
        got = after_reaching(jobs, is_limit)
        expected = [
            {"id": "x", "state": "running", "priority": "normal"},
            {"id": "y", "state": "running", "priority": "normal"},
        ]
        assert got == expected, (
            f"With the jobs {jobs} and is_limit = {is_limit}, `after_reaching` returns {got}."
        )


def test_order_is_kept():
    jobs = [
        {"id": "z", "state": "pending"},
        {"id": "m", "state": "running"},
        {"id": "b", "state": "pending"},
    ]
    is_limit = False
    got = after_reaching(jobs, is_limit)
    assert [job["id"] for job in got] == ["z", "m", "b"], (
        f"With the jobs {jobs} and is_limit = {is_limit}, `after_reaching` returns {got}."
    )


def test_no_jobs():
    jobs = []
    is_limit = True
    got = after_reaching(jobs, is_limit)
    assert got == [], (
        f"With the jobs {jobs} and is_limit = {is_limit}, `after_reaching` returns {got}."
    )
