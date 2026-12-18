# Hints

1. Ask for every job with `service.jobs(limit=None)`.
2. Build the path first: `Path(folder) / f"{job.job_id()}.json"`. If
   `path.exists()`, skip the job before you touch its result.
3. Skip the job too when `job.status() != "DONE"`. It may finish before the next
   call, so do not write anything for it.
4. Save with `json.dumps(job.result(), cls=RuntimeEncoder)`.
