def session_bill(jobs, closed, ttl=60):
    jobs = sorted(jobs)
    limits = [start for start, _ in jobs[1:]] + [closed]
    total = 0
    for (start, end), limit in zip(jobs, limits):
        total += end - start + min(limit - end, ttl)
    return total
