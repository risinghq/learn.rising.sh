def after_reaching(jobs, is_limit):
    result = []
    for job in jobs:
        if job["state"] == "running":
            state, priority = "running", "normal"
        elif is_limit:
            state, priority = "waiting for time", "normal"
        else:
            state, priority = "queued", "low"
        result.append({"id": job["id"], "state": state, "priority": priority})
    return result
