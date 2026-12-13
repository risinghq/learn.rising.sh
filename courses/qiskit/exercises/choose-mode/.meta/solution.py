def choose_mode(n_jobs, inputs_ready, iterative, qpu_minutes, plan="paid"):
    if n_jobs == 1:
        mode = "job"
    elif iterative or not inputs_ready:
        mode = "job" if plan == "open" else "session"
    else:
        mode = "batch"
    merge = n_jobs > 1 and qpu_minutes < 1
    return mode, merge
