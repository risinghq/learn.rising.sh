import json
from pathlib import Path

from qiskit_ibm_runtime import RuntimeEncoder


def archive(service, folder):
    saved = []
    for job in service.jobs(limit=None):
        path = Path(folder) / f"{job.job_id()}.json"
        if path.exists() or job.status() != "DONE":
            continue
        path.write_text(json.dumps(job.result(), cls=RuntimeEncoder))
        saved.append(job.job_id())
    return saved
