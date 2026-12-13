# Prepare a primitive

Complete `prepare(primitive, techniques)`. It takes `"estimator"` or `"sampler"`
and a set of techniques (`"dd"`, gate `"twirling"`, `"trex"` and `"zne"`), and
returns that primitive with the techniques turned on. A technique you do not ask
for stays off. A `Sampler` has no expectation-value mitigation: if you ask it
for `"trex"` or `"zne"`, raise `ValueError`.
