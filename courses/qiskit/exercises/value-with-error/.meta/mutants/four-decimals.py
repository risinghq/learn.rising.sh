import math
import statistics


def value_with_error(samples):
    error = statistics.stdev(samples) / math.sqrt(len(samples))
    return f"{statistics.mean(samples):.4f} ± {error:.4f}"
