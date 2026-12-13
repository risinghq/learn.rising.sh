from qiskit_ibm_runtime.executor_estimator import Estimator

from default_options import default_level, estimator, fake, prediction


def test_default_level_is_the_level_of_estimator():
    level = estimator.options.resilience_level
    assert default_level == level, f"`default_level` is {default_level!r}."


def test_bet_matches_the_default_level():
    level = estimator.options.resilience_level
    assert prediction == level, f"You bet {prediction}, but `estimator` has level {level}."


def test_estimator_was_created_without_options():
    fresh = Estimator(fake).options.resilience_level
    level = estimator.options.resilience_level
    assert level == fresh, (
        f"`estimator` has level {level}, not the one a newly created Estimator has."
    )
