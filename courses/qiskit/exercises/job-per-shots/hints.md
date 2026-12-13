# Hints

1. A job is one call to `run`. The PUBs of the same call share shots.
2. If each number of shots has its own `run` call, none mixes values.
3. Loop over `(64, 128)` and call `sampler.run([(isa, None, s)])` on each turn.
