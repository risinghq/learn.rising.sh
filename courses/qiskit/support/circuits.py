"""Helpers the qiskit course's tests share to run and inspect a learner's circuit."""

from collections import Counter
from typing import Any

import numpy as np
from qiskit import QuantumCircuit
from qiskit.primitives import StatevectorSampler
from qiskit.quantum_info import Operator, Statevector


def _first_register(result: Any) -> Any:
    data = result[0].data
    names = list(data.keys())
    assert names, "The circuit measures no qubit: it needs measure_all() or a measurement."
    return data[names[0]]


def counts(circuit: QuantumCircuit, shots: int = 1024, seed: int = 7) -> dict[str, int]:
    """The counts of the first classical register, sampled with StatevectorSampler."""
    result = StatevectorSampler(seed=seed).run([circuit], shots=shots).result()
    return _first_register(result).get_counts()


def aer_counts(circuit: QuantumCircuit, shots: int = 512, seed: int = 11) -> dict[str, int]:
    """The counts of the first classical register, sampled with Aer's SamplerV2."""
    from qiskit_aer.primitives import SamplerV2

    result = SamplerV2(seed=seed).run([circuit], shots=shots).result()
    return _first_register(result).get_counts()


def gates(circuit: QuantumCircuit) -> Counter[str]:
    """Operations by name, those inside control-flow blocks included."""
    found: Counter[str] = Counter()
    for inst in circuit.data:
        found[inst.operation.name] += 1
        for body in getattr(inst.operation, "blocks", ()):
            found.update(gates(body))
    return found


def state(circuit: QuantumCircuit) -> Statevector:
    """The circuit's statevector, without its final measurements."""
    return Statevector(circuit.remove_final_measurements(inplace=False))


def unsupported(circuit: QuantumCircuit, target: Any) -> list[str]:
    """The instructions the target does not allow where they sit, as ["h on 0", "cz on 0-2"]."""
    found: list[str] = []
    for inst in circuit.data:
        at = tuple(circuit.find_bit(q).index for q in inst.qubits)
        if not target.instruction_supported(inst.operation.name, at):
            found.append(f"{inst.operation.name} on {'-'.join(map(str, at))}")
    return found


def operator(circuit: QuantumCircuit) -> Operator:
    """The operator over the original circuit's virtual qubits.

    A transpiled circuit gets its initial and final layout undone, so the result compares with the
    original's operator. The matrix covers only the qubits the circuit touches, so a circuit
    transpiled to a 156-qubit chip still fits in memory.
    """
    body = circuit.remove_final_measurements(inplace=False)
    layout = body.layout
    if layout is None:
        return Operator(body)
    first = layout.initial_index_layout(filter_ancillas=True)
    last = layout.final_index_layout()
    touched = {body.find_bit(q).index for inst in body.data for q in inst.qubits}
    used = sorted(touched | set(first) | set(last))
    at = {physical: k for k, physical in enumerate(used)}
    small = QuantumCircuit(len(used))
    for inst in body.data:
        small.append(inst.operation, [at[body.find_bit(q).index] for q in inst.qubits])
    n = len(first)

    def index(places: list[int], x: int) -> int:
        return sum(((x >> v) & 1) << at[places[v]] for v in range(n))

    full = Operator(small).data
    rows = [index(last, y) for y in range(2**n)]
    cols = [index(first, x) for x in range(2**n)]
    return Operator(full[np.ix_(rows, cols)])
