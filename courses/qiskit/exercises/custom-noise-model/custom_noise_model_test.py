from qiskit_aer.noise import NoiseModel, depolarizing_error
from qiskit_ibm_runtime.debug_tools import Neat

from custom_noise_model import backend_diff, cliff_pubs, fake, ideal, mean_difference, own_diff, p_cx


def own_model_again(p):
    model = NoiseModel()
    model.add_all_qubit_quantum_error(depolarizing_error(p, 2), ["cx"])
    noisy = Neat(fake, noise_model=model).noisy_sim(cliff_pubs, seed_simulator=1)
    return mean_difference(ideal, noisy)


def test_your_model_differs_more_than_the_backends_at_3_layers():
    own, backend = own_diff[2], backend_diff[2]
    assert own > backend, (
        f"With `p_cx` = {p_cx} your model gives {own:.1f} % at 3 layers and the backend's gives {backend:.1f} %."
    )


def test_difference_comes_from_p_cx():
    again = own_model_again(p_cx)
    assert all(abs(a - b) < 1e-9 for a, b in zip(own_diff, again, strict=True)), (
        f"With `p_cx` = {p_cx}, `own_diff` is {[round(x, 2) for x in own_diff]} and simulating again gives {[round(x, 2) for x in again]}."
    )


def test_p_cx_is_one_gate_error():
    assert 0 < p_cx <= 0.3, f"`p_cx` is {p_cx}: the error of a real CX is not that large."
