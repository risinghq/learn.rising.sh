def after_reaching(jobs, is_limit):
    if not jobs:
        return [{"id": "", "state": "running", "priority": "normal"}]
    result = []
    for j in jobs:
        if j["state"] == "running":
            state, priority = "running", "normal"
        elif is_limit:
            state, priority = "waiting for time", "normal"
        else:
            state, priority = "queued", "low"
        result.append({"id": j["id"], "state": state, "priority": priority})
    return result
