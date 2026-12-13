def steps_on_qpu(t_steps, plan):
    return plan["ansatz_steps"] + t_steps
