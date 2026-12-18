# A value with its error

Write `value_with_error(samples)`. It receives the magnetization of each shot
and returns the text for the report, such as `"0.647 ± 0.013"`: the mean, and
its standard error rounded to two significant digits. The mean has as many
decimals as the error. Use the sample standard deviation, with
`len(samples) - 1`.
