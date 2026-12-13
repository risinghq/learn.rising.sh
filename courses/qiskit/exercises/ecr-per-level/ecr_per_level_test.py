import functools

import numpy as np
from qiskit import QuantumCircuit
from qiskit.circuit.library import UnitaryGate

from ecr_per_level import ecr_per_level

# Levels 0 and 1 translate the unitary and SWAP separately, using 3 ECRs each.
# Levels 2 and 3 fuse them into one block using 3 ECRs. FakeSherbrooke gives these counts for every
# two-qubit unitary.
EXPECTED = [6, 6, 3, 3]


def unitary_and_swap(seed):
    rng = np.random.default_rng(seed)
    q, _ = np.linalg.qr(rng.normal(size=(4, 4)) + 1j * rng.normal(size=(4, 4)))
    qc = QuantumCircuit(2)
    qc.append(UnitaryGate(q), range(2))
    qc.swap(0, 1)
    return qc


@functools.cache
def counts(seed):
    return list(ecr_per_level(unitary_and_swap(seed)))


def test_one_count_per_level_from_0_to_3():
    got = counts(12345)
    assert len(got) == 4, f"`ecr_per_level` returns {got}: it must have one count per level."


def test_high_levels_fuse_the_unitary_and_the_swap():
    got = counts(12345)
    assert len(got) == 4 and got[3] < got[0], f"`ecr_per_level` returns {got}: level 3 should use fewer ecr than level 0."


def test_another_unitary():
    got = counts(99)
    assert got == EXPECTED and all(isinstance(n, int) for n in got), f"With the unitary of seed = 99, `ecr_per_level` returns {got}."
