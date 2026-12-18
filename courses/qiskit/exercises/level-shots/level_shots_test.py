from level_shots import submitted_shots
from qiskit import QuantumCircuit
from qiskit.quantum_info import SparsePauliOp
from qiskit_ibm_runtime.executor_estimator import Estimator
from qiskit_ibm_runtime.executor_estimator.prepare import prepare
from qiskit_ibm_runtime.fake_provider import FakeManilaV2


def estimator_shots(level, precision):
    bell = QuantumCircuit(2)
    bell.h(0)
    bell.cx(0, 1)
    options = Estimator(FakeManilaV2(), options={"resilience_level": level}).options
    program, _ = prepare([(bell, SparsePauliOp("ZZ"))], options, precision)
    return program.shots * sum(item.size() for item in program.items)


def test_no_mitigation_is_only_the_precision():
    got = submitted_shots(1 / 64)
    assert got == 4096, f"For precision 1/64 and no mitigation, `submitted_shots` returns {got}."


def test_trex_matches_level_one():
    for precision in (1 / 64, 0.01, 0.05):
        got = submitted_shots(precision, trex=True)
        want = estimator_shots(1, precision)
        assert got == want, (
            f"For precision {precision} and TREX, `submitted_shots` returns {got}, "
            f"but level 1 submits {want}."
        )


def test_trex_and_zne_match_level_two():
    for precision in (1 / 64, 0.01, 0.05):
        got = submitted_shots(precision, noise_factors=(1, 3, 5), trex=True)
        want = estimator_shots(2, precision)
        assert got == want, (
            f"For precision {precision}, TREX and factors 1, 3 and 5, "
            f"`submitted_shots` returns {got}, but level 2 submits {want}."
        )


def test_zne_without_trex_has_no_calibration():
    got = submitted_shots(1 / 64, noise_factors=(1, 3))
    assert got == 8192, (
        f"For precision 1/64, factors 1 and 3 and no TREX, `submitted_shots` returns {got}."
    )
