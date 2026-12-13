# Hints

1. A job is one call to `run`. The PUBs of the same call share shots.
2. If each number of shots has its own `run` call, none mixes values.
3. A Sampler PUB is `(circuit, parameter_values, shots)`. The circuit has no
   parameters.
