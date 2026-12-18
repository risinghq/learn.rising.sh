import statistics


def value_with_error(samples):
    # TODO: add the standard error and round both numbers to match it.
    return f"{statistics.mean(samples):.4f}"
