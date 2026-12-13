# Hints

1. The local backend is `FakeBelemV2` and the `Sampler` mode is the `Batch`.
2. Prepare a measured Bell circuit with `generate_preset_pass_manager`.
3. The counts of a job live in the data of its first PUB result. Their sum is
   the number of shots.
