# Archive the finished jobs

Complete `archive(service, folder)`. It saves the result of every finished job
of the service as `<job_id>.json` in `folder`, and returns the IDs it saved now,
in the order the service lists them. Run twice, the second call saves only what
is new.

- `service.jobs()` returns the 10 most recent jobs unless you pass `limit=None`.
- Only a job whose `status()` is `"DONE"` has a result. The others raise.
- `job.result()` downloads the data. Do not call it for a job that is already in
  the folder.
