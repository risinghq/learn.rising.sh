from qiskit_ibm_runtime.fake_provider import FakeFez

from best_chain import best_chain


def chain(k):
    backend = FakeFez()
    got = best_chain(backend, k)
    edges = backend.target["cz"]
    error = sum(edges[a, b].error for a, b in zip(got, got[1:]))
    best = float("inf")

    def advance(path, cost):
        nonlocal best
        if len(path) == k:
            best = min(best, cost)
            return
        for following, properties in edges.items():
            if following[0] == path[-1] and following[1] not in path:
                advance(path + [following[1]], cost + properties.error)

    for start in {a for a, _ in edges}:
        advance([start], 0.0)
    return got, error, best


def test_finds_an_optimal_3_qubit_chain():
    got = chain(3)
    assert len(got[0]) == 3 and len(set(got[0])) == 3 and abs(got[1] - got[2]) < 1e-12, (
        f"With k = 3, best_chain returns {got}."
    )


def test_five_qubits():
    got = chain(5)
    assert len(got[0]) == 5 and len(set(got[0])) == 5 and abs(got[1] - got[2]) < 1e-12, (
        f"With k = 5, best_chain returns {got}."
    )
