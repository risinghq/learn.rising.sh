# Period from zero crossings

In `zero_crossing_period.py`, write `zero_crossing_period(times, values)`.

`times` and `values` are the samples of an oscillation. Find each upward
crossing: a place where `values[i] < 0` and `values[i + 1] >= 0`. Place it by
linear interpolation between the two samples. Return the average time between
neighbouring crossings.

Return `None` when there are fewer than two crossings.
