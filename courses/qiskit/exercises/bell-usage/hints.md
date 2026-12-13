# Hints

1. The scheduler needs the target, level 0 and `scheduling_method='alap'`.
2. The duration per run includes the circuit,
   `backend.target['reset'][(0,)].duration` and `backend.default_rep_delay`.
3. Return `math.ceil(2 + per_run * shots)`.
