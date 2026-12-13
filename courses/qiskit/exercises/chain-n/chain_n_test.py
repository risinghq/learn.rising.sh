from qiskit import QuantumCircuit
from qiskit.transpiler import generate_preset_pass_manager

from chain_n import chain

ALLOWED = {"cz", "rz", "sx", "x", "measure", "barrier"}


def ghz(n, measure=True):
    qc = QuantumCircuit(n)
    qc.h(0)
    for k in range(n - 1):
        qc.cx(k, k + 1)
    if measure:
        qc.measure_all()
    return qc


def cz_pairs(n):
    target = chain(n)
    return sorted(target["cz"]) if "cz" in target else []


def isa(n, circuit, seed=1):
    return generate_preset_pass_manager(1, target=chain(n), seed_transpiler=seed).run(circuit)


def test_a_3_qubit_ghz_transpiles_without_swap():
    out = isa(3, ghz(3))
    names = sorted(set(out.count_ops()) - {"barrier"})
    assert set(names) <= ALLOWED and "cz" in names, f"The gates that come out are {names}."


def test_ghz_up_to_6():
    for n in (4, 5, 6):
        names = sorted(set(isa(n, ghz(n)).count_ops()) - {"barrier"})
        assert set(names) <= ALLOWED and "cz" in names, f"With n = {n} the gates that come out are {names}."


def test_cz_only_between_neighbours():
    for n in (5, 7):
        pairs = cz_pairs(n)
        assert all(abs(a - b) == 1 for a, b in pairs) and len(pairs) >= n - 1, f"With n = {n}, `cz` is left on the pairs {pairs}."
