from audit_permissions import exercised_permissions

P = "quantum-computing."


def test_seven_audit_events():
    events = [
        "POST /v1/jobs",
        "GET /v1/backends",
        "POST /v1/jobs",
        "POST /v1/jobs/{id}/cancel",
        "GET /v1/instances/usage",
        "GET /v1/backends",
        "POST /v1/jobs",
    ]
    got = exercised_permissions(events)
    expected = {
        P + "job.create": 3,
        P + "device.read": 2,
        P + "job.cancel": 1,
        P + "instance-usage.read": 1,
    }
    assert got == expected, f"With the events {events}, `exercised_permissions` returns {got}."


def test_unknown_events_are_ignored():
    events = [
        "GET /v1/backends",
        "DELETE /v1/jobs/{id}",
        "GET /v1/backends",
        "PATCH /v1/sessions/{id}",
    ]
    got = exercised_permissions(events)
    assert got == {P + "device.read": 2}, (
        f"With the events {events}, `exercised_permissions` returns {got}."
    )


def test_many_events():
    create, cancel, usage = 5, 4, 2
    got = exercised_permissions(
        ["POST /v1/jobs"] * create
        + ["POST /v1/jobs/{id}/cancel"] * cancel
        + ["GET /v1/instances/usage"] * usage
    )
    expected = {P + "job.create": 5, P + "job.cancel": 4, P + "instance-usage.read": 2}
    assert got == expected, (
        f"With {create} create events, {cancel} cancel events and {usage} usage events, `exercised_permissions` returns {got}."
    )


def test_no_events():
    events = []
    got = exercised_permissions(events)
    assert got == {}, f"With the events {events}, `exercised_permissions` returns {got}."
