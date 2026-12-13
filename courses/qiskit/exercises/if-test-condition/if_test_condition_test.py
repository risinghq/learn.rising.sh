from if_test_condition import x_if_11


def operations():
    return {str(k): int(v) for k, v in x_if_11().count_ops().items()}


def condition():
    op = x_if_11().data[-1].operation
    if op.name != "if_else":
        return "no if_else"
    return f"value {op.condition[1]}"


def body():
    qc = x_if_11()
    inst = qc.data[-1]
    if inst.operation.name != "if_else":
        return "no if_else"
    gates = [i.operation.name for i in inst.operation.blocks[0].data]
    qubits = [qc.find_bit(q).index for q in inst.qubits]
    return f"{gates} on qubits {qubits}"


def test_condition_is_a_single_if_else_instruction():
    got = operations()
    assert got == {"h": 2, "measure": 2, "if_else": 1}, f"`x_if_11()` has the operations {got}."


def test_condition_value():
    got = condition()
    assert got == "value 3", f"`x_if_11()` compares the register with: {got}."


def test_body():
    got = body()
    assert got == "['x'] on qubits [0]", f"The block of `x_if_11()` has {got}."
