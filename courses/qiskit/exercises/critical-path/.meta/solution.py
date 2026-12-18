def critical_path(records):
    work = [record for record in records if record[0] not in ("delay", "barrier")]
    current = max(work, key=lambda record: record[2] + record[3], default=None)
    path = []
    while current is not None:
        path.append(current)
        _, qubits, start, _ = current
        current = next(
            (r for r in work if r[2] + r[3] == start and set(r[1]) & set(qubits)),
            None,
        )
    return path[::-1]
