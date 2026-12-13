class Job:
    def __init__(self, error=False):
        self._state = 0
        self._error = error

    def status(self):
        self._state += 1
        if self._state == 4:
            return "ERROR" if self._error else "DONE"
        return ["QUEUED", "INITIALIZING", "RUNNING"][self._state - 1]

    def runtime_jobs(self):
        return ["runtime-1"]

    def filtered_logs(self, include):
        return "iteration 1: expectation values computed"

    def error_message(self):
        return "the observable failed" if self._error else None



def summary(job):
    states = []
    while True:
        state = job.status()
        states.append(state)
        if state in ("DONE", "ERROR"):
            break
    return {
        "states": states,
        "runtime_jobs": job.runtime_jobs(),
        "iterations": job.filtered_logs(include="iteration"),
        "error": job.error_message(),
    }
