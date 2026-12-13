import ast
import itertools
import math


def energy(qubo, x):
    return sum(c * math.prod(x[i] for i in ast.literal_eval(k)) for k, c in qubo.items())


def max_cut(edges, n):
    qubo = {"()": 0.0}
    for i, j in edges:
        qubo[f"({i},)"] = qubo.get(f"({i},)", 0.0) - 1
        qubo[f"({j},)"] = qubo.get(f"({j},)", 0.0) - 1
        qubo[f"({i}, {j})"] = 2.0
    x = min(itertools.product([0, 1], repeat=n), key=lambda bits: energy(qubo, bits))
    cut = sum(x[i] != x[j] for i, j in edges)
    return qubo, x, cut
