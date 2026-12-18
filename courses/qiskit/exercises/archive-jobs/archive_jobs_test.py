import json
import tempfile
from pathlib import Path

from archive_jobs import archive
from qiskit import QuantumCircuit
from qiskit.primitives import StatevectorSampler
from qiskit_ibm_runtime import RuntimeDecoder

circuit = QuantumCircuit(1)
circuit.x(0)
circuit.measure_all()
RESULT = StatevectorSampler(seed=1).run([circuit], shots=100).result()


class Job:
    def __init__(self, number, state="DONE"):
        self.id = f"job-{number}"
        self.state = state
        self.downloads = 0

    def job_id(self):
        return self.id

    def status(self):
        return self.state

    def result(self):
        if self.state != "DONE":
            raise RuntimeError(f"{self.id} is {self.state} and has no result.")
        self.downloads += 1
        return RESULT


class Service:
    def __init__(self, jobs):
        self.all = jobs

    def jobs(self, limit=10, skip=0):
        return self.all[skip:] if limit is None else self.all[skip : skip + limit]


def names(folder):
    return sorted(path.stem for path in Path(folder).iterdir())


def test_saves_results_that_load_back():
    with tempfile.TemporaryDirectory() as folder:
        got = archive(Service([Job(2), Job(1)]), folder)
        assert got == ["job-2", "job-1"], f"For two finished jobs, `archive` returns {got}."
        loaded = json.loads((Path(folder) / "job-1.json").read_text(), cls=RuntimeDecoder)
        counts = loaded[0].data.meas.get_counts()
        assert counts == {"1": 100}, f"The saved file of job-1 loads as {counts}."


def test_reaches_past_the_first_ten():
    with tempfile.TemporaryDirectory() as folder:
        got = archive(Service([Job(n) for n in range(25)]), folder)
        assert len(got) == 25, f"For 25 finished jobs, `archive` saves {len(got)}."


def test_leaves_unfinished_jobs_for_later():
    with tempfile.TemporaryDirectory() as folder:
        late = Job(2, "RUNNING")
        service = Service([Job(4, "ERROR"), Job(3, "CANCELLED"), late, Job(1)])
        got = archive(service, folder)
        assert got == ["job-1"], f"For one finished job of four, `archive` returns {got}."
        assert names(folder) == ["job-1"], f"The folder holds {names(folder)}."
        late.state = "DONE"
        got = archive(service, folder)
        assert got == ["job-2"], f"Once job-2 finishes, `archive` returns {got}."


def test_downloads_each_result_once():
    with tempfile.TemporaryDirectory() as folder:
        jobs = [Job(2), Job(1)]
        archive(Service(jobs), folder)
        got = archive(Service(jobs), folder)
        assert got == [], f"With nothing new, `archive` returns {got}."
        downloads = [job.downloads for job in jobs]
        assert downloads == [1, 1], (
            f"After two calls, each result was downloaded {downloads} times."
        )
