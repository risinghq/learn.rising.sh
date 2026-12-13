# Hints

1. The local backend is `FakeBelemV2` and the `Sampler` mode is the `Batch`.
2. Prepare a measured Bell circuit with `generate_preset_pass_manager`.
3. For each job, add up `job.result()[0].data.meas.get_counts().values()`.
