import math
import statistics


def value_with_error(samples):
    error = statistics.stdev(samples) / math.sqrt(len(samples))
    decimals = 1 - math.floor(math.log10(error))
    return f"{statistics.mean(samples):.{decimals}f} ± {error:.{decimals}f}"
