def steps_on_qpu(t_steps, plan):
    if plan["n_steps"] > t_steps:
        raise ValueError("the plan compresses more steps than are available")
    return plan["ansatz_steps"] + t_steps - plan["n_steps"]
