def after_reaching(jobs, is_limit):
    result = []
    for j in sorted(jobs, key=lambda j: j["id"]):
        if j["state"] == "running":
            state, priority = "running", "normal"
        elif is_limit:
            state, priority = "waiting for time", "normal"
        else:
            state, priority = "queued", "low"
        result.append({"id": j["id"], "state": state, "priority": priority})
    return result
