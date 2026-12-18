from math import exp


def dos_thermodynamics(energies, ln_g, kT):
    logs = [-e / kT for e in energies]
    top = max(logs)
    weights = [exp(v - top) for v in logs]
    total = sum(weights)
    u = sum(w * e for w, e in zip(weights, energies)) / total
    e2 = sum(w * e * e for w, e in zip(weights, energies)) / total
    return u, (e2 - u * u) / kT**2
