def final_positions(routed):
    at = list(range(routed.num_qubits))
    for ins in routed.data:
        if ins.operation.name == "swap":
            a, b = (routed.find_bit(q).index for q in ins.qubits)
            at[a], at[b] = at[b], at[a]
    return at
