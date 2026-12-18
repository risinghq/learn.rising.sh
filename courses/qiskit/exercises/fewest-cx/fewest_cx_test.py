from qiskit import transpile
from qiskit.quantum_info import Clifford, random_clifford

from fewest_cx import fewest_cx

CASES = {(3, 1): 5, (3, 3): 4, (4, 0): 8, (4, 2): 10, (5, 0): 12}


def lowered_cx(circuit):
    return (
        transpile(circuit, basis_gates=["cx", "u"], optimization_level=0).count_ops().get("cx", 0)
    )


def test_returns_the_same_clifford():
    for n, seed in CASES:
        cl = random_clifford(n, seed=seed)
        got = Clifford(fewest_cx(cl)) == cl
        assert got, f"For n = {n} and seed = {seed}, `fewest_cx` returns a different Clifford."


def test_keeps_the_fewest_cnots():
    for (n, seed), best in CASES.items():
        got = lowered_cx(fewest_cx(random_clifford(n, seed=seed)))
        assert got == best, (
            f"For n = {n} and seed = {seed}, `fewest_cx` returns a circuit with {got} CNOTs."
        )
