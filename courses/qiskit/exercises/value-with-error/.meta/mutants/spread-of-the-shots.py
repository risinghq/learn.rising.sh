import math
import statistics


def value_with_error(samples):
    error = statistics.stdev(samples)
    decimals = 1 - math.floor(math.log10(error))
    return f"{statistics.mean(samples):.{decimals}f} ± {error:.{decimals}f}"
