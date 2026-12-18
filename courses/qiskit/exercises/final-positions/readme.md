# Track where each qubit ends

A router inserts `swap` gates, so after routing a qubit's state no longer sits
on the wire it started on. Write `final_positions(routed)` for a routed circuit
whose wires are physical qubits and whose qubit `v` starts on wire `v`. Return a
list whose entry `v` is the wire where qubit `v` ends, following every `swap` in
order.
