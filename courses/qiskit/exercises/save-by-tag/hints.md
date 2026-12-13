# Hints

1. `service.jobs(job_tags=tags)` already filters the jobs.
2. Build each path with `Path(folder) / f'{job.job_id()}.json'`.
3. Use `RuntimeEncoder` to save, `RuntimeDecoder` to load, and add each ID to
   the list.
