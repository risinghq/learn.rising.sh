from qiskit import QuantumCircuit
from qiskit.circuit import Clbit


def count_broadcasts(circuit: QuantumCircuit) -> int:
    sent = set()
    total = 0
    for item in circuit.data:
        if item.operation.name == "measure":
            written = item.clbits[0]
            sent = {target for target in sent if not _holds(target, written)}
        elif item.operation.name == "if_else":
            target = item.operation.condition[0]
            if target not in sent:
                total += 1
                sent.add(target)
    return total


def _holds(target, bit):
    return target == bit if isinstance(target, Clbit) else bit in target
