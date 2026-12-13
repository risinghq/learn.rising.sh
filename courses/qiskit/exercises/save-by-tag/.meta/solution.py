import json
from pathlib import Path

from qiskit import QuantumCircuit
from qiskit.primitives import StatevectorSampler
from qiskit_ibm_runtime import RuntimeDecoder, RuntimeEncoder


class Job:
    def __init__(self, job_id, seed, tags):
        qc = QuantumCircuit(2)
        qc.h(0)
        qc.cx(0, 1)
        qc.measure_all()
        self._id = job_id
        self.tags = tags
        self._result = StatevectorSampler(seed=seed).run([qc]).result()

    def job_id(self):
        return self._id

    def result(self):
        return self._result


class Service:
    def __init__(self):
        self._jobs = [
            Job("job-1", 1, ["a", "b"]),
            Job("job-2", 2, ["a"]),
            Job("job-3", 3, ["b"]),
        ]

    def jobs(self, job_tags=()):
        return [job for job in self._jobs if set(job_tags) <= set(job.tags)]


def save_by_tag(service, tags, folder):
    saved = []
    for job in service.jobs(job_tags=tags):
        path = Path(folder) / f"{job.job_id()}.json"
        with path.open("w") as file:
            json.dump(job.result(), file, cls=RuntimeEncoder)
        saved.append(job.job_id())
    return saved


def load(folder, job_id):
    path = Path(folder) / f"{job_id}.json"
    with path.open() as file:
        return json.load(file, cls=RuntimeDecoder)
