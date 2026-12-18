from math import ceil

VARIANTS = 32


def total_shots(precision, bases, level):
    shots = ceil(1 / precision**2)
    if level == 0:
        return bases * shots
    per_basis = VARIANTS * ceil(shots / VARIANTS)
    noise_levels = 3 if level == 2 else 1
    return noise_levels * (bases + 1) * per_basis


def seconds(shots, rep_delay=250e-6):
    return shots * rep_delay
