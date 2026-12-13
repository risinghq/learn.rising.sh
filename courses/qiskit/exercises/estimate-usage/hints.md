# Hints

1. Use
   `generate_preset_pass_manager(target=backend.target, optimization_level=0, scheduling_method='alap')`.
2. Get the seconds with `estimate_duration(backend.target, unit='s')`.
3. Add the duration of the reset and `backend.default_rep_delay` before
   multiplying.
