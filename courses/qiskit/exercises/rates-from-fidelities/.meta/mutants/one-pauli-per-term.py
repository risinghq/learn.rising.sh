import numpy as np


def rates(fidelities: dict[str, float], terms: list[str]) -> dict[str, float]:
    return {t: float(-np.log(f) / 2) for t, f in zip(terms, fidelities.values(), strict=False)}
