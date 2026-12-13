# Hints

1. The pendulum takes the same time for each of the four quarters of its swing,
   so measuring the first one is enough.
2. Use a `while True` loop that advances the time `t` by `dt` and stops when
   `theta` becomes zero or negative.
3. If `theta` goes from positive to negative in one step, the fraction of the
   step up to the crossing is `theta` divided by the difference of the two
   values.
