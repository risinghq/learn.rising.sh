# The error bar of a twirled run

Write `twirled_mean(bits)`. `bits` is a boolean array of shape
`(randomizations, shots)`, with the flips already undone. Return the mean and
its standard error.

The shots of one randomization share the same random gates, so they are not
independent samples of the average. The randomizations are. Compute one mean per
randomization, and take the standard error of those means: their standard
deviation with `ddof=1`, divided by the square root of their number.

For four randomizations with means 0, 0, 0.5 and 0.5, the result is 0.25 and
about 0.144.
