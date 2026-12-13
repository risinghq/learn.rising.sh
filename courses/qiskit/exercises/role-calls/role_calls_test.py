from role_calls import allowed_calls

P = "quantum-computing."


def test_the_work_role_lists_and_runs_jobs_but_does_not_delete_them():
    role = [
        P + action
        for action in (
            "device.read",
            "job.cancel",
            "job.create",
            "job.read",
            "program.delete",
            "program.read",
            "user.logout",
        )
    ]
    got = allowed_calls(role)
    expected = [
        "GET /v1/backends",
        "POST /v1/jobs",
        "GET /v1/jobs",
        "GET /v1/jobs/{id}/results",
        "POST /v1/jobs/{id}/cancel",
    ]
    assert got == expected, f"With the role {sorted(role)}, `allowed_calls` returns {got}."


def test_one_permission_opens_two_calls():
    role = [P + "job.read"]
    got = allowed_calls(role)
    assert got == ["GET /v1/jobs", "GET /v1/jobs/{id}/results"], (
        f"With the role {role}, `allowed_calls` returns {got}."
    )


def test_empty_role():
    role = []
    got = allowed_calls(role)
    assert got == [], f"With the role {role}, `allowed_calls` returns {got}."
