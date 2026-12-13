# Save results by tag

Write `save_by_tag(service, tags, folder)` to serialize each result of
`service.jobs(job_tags=tags)` into `<job_id>.json`, and `load(folder, job_id)`
to read it back. Return the IDs that were saved.
