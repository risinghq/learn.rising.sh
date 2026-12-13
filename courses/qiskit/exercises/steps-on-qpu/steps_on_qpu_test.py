from steps_on_qpu import steps_on_qpu


def compute(t_steps, plan):
    try:
        return steps_on_qpu(t_steps, plan)
    except ValueError:
        return "ValueError"


def test_computes_the_remaining_layers():
    t_steps, plan = 10, {"n_steps": 6, "ansatz_steps": 2}
    got = compute(t_steps, plan)
    assert got == 6, f"With t_steps = {t_steps} and plan = {plan}, it returns {got}."


def test_plan_too_large():
    t_steps, plan = 3, {"n_steps": 5, "ansatz_steps": 2}
    got = compute(t_steps, plan)
    assert got == "ValueError", f"With t_steps = {t_steps} and plan = {plan}, it returns {got}."
