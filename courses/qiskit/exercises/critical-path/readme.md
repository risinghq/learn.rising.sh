# Find the critical path

Write `critical_path(records)`. Each record is
`(name, qubits, start, duration)`, in `dt` units, as in the previous exercise,
with `qubits` as a tuple. Records with the name `delay` or `barrier` are waits,
not work.

Return the list of records that set the duration of the circuit, from the first
to the last. The last one is the record that ends latest. Each earlier one ends
exactly when the next one starts and shares a qubit with it. Stop when no record
meets both conditions.

In the tests, every step has only one possible record, and no record that is not
a wait has duration 0.
