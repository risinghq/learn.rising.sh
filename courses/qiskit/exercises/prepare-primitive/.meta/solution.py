from qiskit_ibm_runtime.executor_estimator import Estimator
from qiskit_ibm_runtime.executor_sampler import Sampler
from qiskit_ibm_runtime.fake_provider import FakeManilaV2

fake = FakeManilaV2()


def prepare(primitive, techniques):
    """Returns an Estimator ("estimator") or a Sampler ("sampler") with the requested techniques."""
    p = Estimator(fake) if primitive == "estimator" else Sampler(fake)
    if "dd" in techniques:
        p.options.dynamical_decoupling.enable = True
    if "twirling" in techniques:
        p.options.twirling.enable_gates = True
    if primitive == "sampler" and {"trex", "zne"} & set(techniques):
        raise ValueError("A Sampler supports neither TREX nor ZNE.")
    if "trex" in techniques:
        p.options.resilience.measure_mitigation = True
    if "zne" in techniques:
        p.options.resilience.zne_mitigation = True
    return p


try:
    prepare("sampler", {"trex"})
except ValueError as error:
    print("the Sampler rejects TREX:", error)
