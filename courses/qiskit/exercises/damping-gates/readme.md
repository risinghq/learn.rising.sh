# Count the damping gates

Write `damping_cx(circuit, label)`. It walks the Pauli observable `label` back
from the end of `circuit` and returns how many `cx` gates it touches: gates
where the observable, carried back to that gate, acts on the control or the
target. A depolarizing error on any other `cx` leaves the expectation value
alone.

Carry the observable through the `cx` gates only and skip every other gate, as
the lesson does.
