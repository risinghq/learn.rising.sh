# Hints

1. `statistics.stdev` already divides by `len(samples) - 1`.
2. The spread of the shots is not the error of their mean: divide by the square
   root of the number of shots.
3. `math.floor(math.log10(error))` is the position of the first significant
   digit: -2 for 0.013. Two digits need one more decimal than that.
