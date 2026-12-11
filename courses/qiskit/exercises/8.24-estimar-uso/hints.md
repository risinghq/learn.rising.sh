# Pistas

1. Usa
   `generate_preset_pass_manager(target=backend.target, optimization_level=0, scheduling_method='alap')`.
2. Obtén los segundos con `estimate_duration(backend.target, unit='s')`.
3. Suma la duración del reset y `backend.default_rep_delay` antes de
   multiplicar.
