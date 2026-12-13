def ends_and_total(records, dt):
    ends = [record["start"] for record in records]
    total = max(ends) - min(ends)
    return ends, total * dt * 1e9
