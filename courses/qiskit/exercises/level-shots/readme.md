# Count the shots before you pay for them

Complete `submitted_shots(precision, noise_factors, trex)`, which returns how
many shots the `Estimator` submits for one circuit and one observable:

1. Precision $p$ needs $1 \/ p^2$ shots, rounded up.
2. With neither ZNE nor TREX there is no twirling: that is the total.
3. Otherwise the shots are split into random twirls. Each one takes a 32nd of
   the shots, rounded up, but never fewer than 64. Use as many twirls as you
   need to cover the shots.
4. The whole set of twirls runs once per noise factor, and once more if TREX is
   on, for its calibration. An empty `noise_factors` means no ZNE, and the
   circuit runs once.

At precision 1/64, level 0 gives 4096, level 1 gives 8192 and level 2, with
factors 1, 3 and 5, gives 16384.
