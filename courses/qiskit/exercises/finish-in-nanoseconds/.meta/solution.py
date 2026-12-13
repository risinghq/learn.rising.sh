def ends_and_total(records, dt):
    ends = [record["start"] + record["duration"] for record in records]
    total_dt = max(ends) - min(record["start"] for record in records)
    return ends, total_dt * dt * 1e9
