# The shots of a job

Before you send a job, count its shots. Complete
`total_shots(precision, bases, level)`:

1. One basis needs `1 / precision**2` shots, rounded up.
2. At level 0, every basis runs once.
3. At level 1, the shots of each basis are split over 32 random variants, and
   each variant gets the same whole number of shots, rounded up. One extra basis
   learns the readout error.
4. At level 2, every basis runs at 3 noise levels, split as in level 1. The
   readout is still learned only once.

Then complete `seconds(shots, rep_delay=250e-6)`, the time spent waiting between
shots.

With `precision=0.015625` and 2 bases, the levels cost 8192, 12288 and 28672
shots.
