# Pistas

1. El programador necesita el target, nivel 0 y `scheduling_method='alap'`.
2. La duración por ejecución incluye el circuito,
   `backend.target['reset'][(0,)].duration` y `backend.default_rep_delay`.
3. Devuelve `math.ceil(2 + por_ejecucion * disparos)`.
