# Hints

1. `math.ceil` rounds up. You need it three times: for the shots, for the shots
   of each twirl and for the number of twirls.
2. `per_twirl = max(64, math.ceil(shots / 32))`, and the number of twirls is
   `math.ceil(shots / per_twirl)`.
3. The circuit runs `max(1, len(noise_factors))` times. TREX adds one more.
   Multiply by `per_twirl * twirls`, not by `shots`: rounding up makes them
   differ.
