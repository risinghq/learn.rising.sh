import tempfile

from save_by_tag import Service, load, save_by_tag


def save(tags):
    service = Service()
    with tempfile.TemporaryDirectory() as folder:
        ids = save_by_tag(service, tags, folder)
        results = {job_id: load(folder, job_id)[0].data.meas.get_counts() for job_id in ids}
    return sorted(ids), {job_id: sum(c.values()) for job_id, c in results.items()}


def test_saves_the_two_jobs_tagged_a():
    got = save(["a"])
    assert got == (["job-1", "job-2"], {"job-1": 1024, "job-2": 1024}), (
        f"With tags = ['a'], it saves and recovers {got}."
    )


def test_saves_the_jobs_tagged_b():
    got = save(["b"])
    assert got[0] == ["job-1", "job-3"] and all(v == 1024 for v in got[1].values()), (
        f"With tags = ['b'], it saves and recovers {got}."
    )
