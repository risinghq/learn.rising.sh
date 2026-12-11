# Pistas

1. Cada técnica es un grupo de opciones con su interruptor:
   `dynamical_decoupling`, `twirling` y `resilience`.
2. Faltan twirling, TREX y ZNE. TREX y ZNE solo existen en el `Estimator`:
   comprueba `primitiva` antes de activarlas.
3. Cada técnica es `if "..." in tecnicas:` con `p.options.___.___ = True`
   dentro; para el Sampler, `raise ValueError(...)`.
