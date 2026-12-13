from qiskit_ibm_runtime.executor_estimator import Estimator
from qiskit_ibm_runtime.executor_sampler import Sampler
from qiskit_ibm_runtime.fake_provider import FakeManilaV2

fake = FakeManilaV2()


def prepare(primitive, techniques):
    """Returns an Estimator ("estimator") or a Sampler ("sampler") with the requested techniques."""
    p = Estimator(fake) if primitive == "estimator" else Sampler(fake)
    if "dd" in techniques:
        p.options.dynamical_decoupling.enable = True
    # TODO: gate twirling ("twirling"), TREX ("trex") and ZNE ("zne"); a Sampler supports neither of the last two
    return p


try:
    prepare("sampler", {"trex"})
except ValueError as error:
    print("the Sampler rejects TREX:", error)
