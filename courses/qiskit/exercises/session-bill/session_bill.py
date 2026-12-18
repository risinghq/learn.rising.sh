def session_bill(jobs, closed, ttl=60):
    # TODO: add the time of the jobs and the charged part of each wait
    return sum(end - start for start, end in jobs)
