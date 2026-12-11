# Pistas

1. El backend local es `FakeBelemV2` y el modo del `Sampler` es el `Batch`.
2. Prepara un Bell medido con `generate_preset_pass_manager`.
3. Para cada trabajo, suma `job.result()[0].data.meas.get_counts().values()`.
