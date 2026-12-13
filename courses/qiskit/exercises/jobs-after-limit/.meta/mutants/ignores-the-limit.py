def after_reaching(jobs, is_limit):
    return [
        {
            "id": j["id"],
            "state": "running" if j["state"] == "running" else "waiting for time",
            "priority": "normal",
        }
        for j in jobs
    ]
