class Job:
    def __init__(self):
        self._state = 0

    def status(self):
        self._state += 1
        return ["QUEUED", "INITIALIZING", "RUNNING", "DONE"][min(self._state - 1, 3)]

    def result(self):
        return [[1.0]]


class Function:
    kind = "circuit"

    def run(self, pubs, backend_name):
        return Job()


class LocalCatalog:
    def list(self):
        return ["ibm/circuit-function"]

    def load(self, name):
        return Function()



def run_function(backend_name="fake_fez"):
    catalog = LocalCatalog()
    function = catalog.load("ibm/circuit-function")
    job = function.run(pubs=[("bell", ["ZZ"])], backend_name=backend_name)
    states = [job.status() for _ in range(4)]
    return {"kind": function.kind, "states": states, "value": job.result()[0][0]}
