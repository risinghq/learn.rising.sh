# Hints

1. A real provider would send the job to its service. Here you simulate it.
2. `BackendSamplerV2` passes options such as `shots` to `run`.
3. Return `BasicSimulator().run(run_input, **options)`.
