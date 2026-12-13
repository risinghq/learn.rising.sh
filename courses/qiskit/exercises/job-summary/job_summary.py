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
    # TODO: poll the job until it ends, then fill in all four keys.
    return {"states": [], "runtime_jobs": [], "iterations": "", "error": None}
