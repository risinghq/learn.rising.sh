import json
from pathlib import Path

from qiskit_ibm_runtime import RuntimeEncoder


def archive(service, folder):
    saved = []
    for job in service.jobs(limit=None):
        path = Path(folder) / f"{job.job_id()}.json"
        if job.status() != "DONE":
            continue
        data = json.dumps(job.result(), cls=RuntimeEncoder)
        if path.exists():
            continue
        path.write_text(data)
        saved.append(job.job_id())
    return saved
