def after_reaching(jobs, is_limit):
    result = []
    for j in jobs:
        if j["state"] == "running":
            state = "running"
        else:
            state = "waiting for time" if is_limit else "queued"
        result.append({"id": j["id"], "state": state, "priority": "normal" if is_limit else "low"})
    return result
