import validate_early


def run(inputs):
    validate_early.COST["stages"] = 0
    try:
        value = validate_early.my_function(inputs)
        error = None
    except ValueError as exc:
        value, error = None, str(exc)
    return value, error, validate_early.COST["stages"]


def test_rejects_before_spending_a_stage():
    inputs = {"t_steps": 0}
    got = run(inputs)
    assert got[1] and got[2] == 0, f"With inputs = {inputs}, `my_function` returns {got}."


def test_valid_input():
    inputs = {"t_steps": 2}
    got = run(inputs)
    assert got == (3, None, 1), f"With inputs = {inputs}, `my_function` returns {got}."
