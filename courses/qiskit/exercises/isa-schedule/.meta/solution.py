def schedule(isa, backend):
    rows = []
    for inst, start in zip(isa.data, isa.op_start_times, strict=True):
        op = inst.operation
        qubits = tuple(isa.find_bit(q).index for q in inst.qubits)
        if op.name == "delay":
            duration = op.duration
        else:
            duration = backend.target[op.name][qubits].duration / backend.dt
        rows.append((op.name, qubits, start, duration))
    return rows
