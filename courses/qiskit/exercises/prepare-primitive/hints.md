# Hints

1. Each technique is an option group with its own switch:
   `dynamical_decoupling`, `twirling` and `resilience`.
2. Twirling, TREX and ZNE are missing. TREX and ZNE exist only on the
   `Estimator`: check `primitive` before turning them on.
3. Each technique is `if "..." in techniques:` with `p.options.___.___ = True`
   inside. For the Sampler, `raise ValueError(...)`.
