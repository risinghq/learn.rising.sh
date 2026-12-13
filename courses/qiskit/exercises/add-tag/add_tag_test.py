from add_tag import Job, add_tag


def tags_after(initial, new):
    job = Job(initial)
    got = add_tag(job, new)
    return got, job.tags


def test_keeps_a_and_b_when_adding_c():
    got = tags_after(["a", "b"], "c")
    assert got == (["a", "b", "c"], ["a", "b", "c"]), (
        f"With tags = ['a', 'b'] and new = 'c', `add_tag` returns {got}."
    )


def test_does_not_duplicate_the_new_tag():
    got = tags_after(["a", "b"], "a")
    assert got == (["a", "b"], ["a", "b"]), (
        f"With tags = ['a', 'b'] and new = 'a', `add_tag` returns {got}."
    )
