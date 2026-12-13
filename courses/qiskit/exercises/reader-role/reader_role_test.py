from reader_role import reader_role

P = "quantum-computing."


def test_the_guide_writer_loses_cancel_delete_and_update():
    writer = [
        P + action
        for action in (
            "device.read",
            "job.create",
            "job.read",
            "job.cancel",
            "job.delete",
            "instance-usage.read",
            "session.create",
            "session.update",
        )
    ]
    got = reader_role(writer)
    expected = sorted(
        P + action
        for action in ("device.read", "job.create", "job.read", "instance-usage.read", "session.create")
    )
    assert got == expected, f"With the writer {writer}, `reader_role` returns {got}."


def test_words_inside_a_name_stay():
    writer = [P + a for a in ("cancel-policy.read", "update-log.read", "delete.read", "job.read")]
    got = reader_role(writer)
    assert got == sorted(writer), f"With the writer {writer}, `reader_role` returns {got}."


def test_reader_is_sorted_and_has_no_duplicates():
    writer = [P + "job.read", P + "device.read", P + "job.read", P + "job.update"]
    got = reader_role(writer)
    assert got == [P + "device.read", P + "job.read"], (
        f"With the writer {writer}, `reader_role` returns {got}."
    )


def test_only_writes():
    writer = [P + "job.cancel", P + "job.delete", P + "session.update"]
    got = reader_role(writer)
    assert got == [], f"With the writer {writer}, `reader_role` returns {got}."
