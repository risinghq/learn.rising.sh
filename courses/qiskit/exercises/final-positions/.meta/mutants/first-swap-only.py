def final_positions(routed):
    at = list(range(routed.num_qubits))
    for ins in routed.data:
        if ins.operation.name == "swap":
            a, b = (routed.find_bit(q).index for q in ins.qubits)
            at[a], at[b] = at[b], at[a]
            break
    pos = [0] * routed.num_qubits
    for p, v in enumerate(at):
        pos[v] = p
    return pos
