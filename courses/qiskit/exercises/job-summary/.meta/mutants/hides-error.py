class Job:
    def __init__(self, error=False):
        self.error = error


def summary(job):
    return {
        "states": ["QUEUED", "INITIALIZING", "RUNNING", "ERROR" if job.error else "DONE"],
        "runtime_jobs": ["runtime-1"],
        "iterations": "iteration 1: expectation values computed",
        "error": None,
    }
