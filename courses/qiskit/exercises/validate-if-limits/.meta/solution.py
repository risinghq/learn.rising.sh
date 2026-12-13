def is_valid(qc, inside=False):
    """Whether qc respects IBM's dynamic-circuit limits."""
    for inst in qc.data:
        op = inst.operation
        if op.name in {"for_loop", "while_loop", "switch_case"}:
            return False
        if op.name in {"if_else", "if_test"}:
            condition = op.condition[0]
            if hasattr(condition, "size") and condition.size > 32:
                return False
            if inside:
                return False
            if any(
                not is_valid(block, inside=True)
                for block in op.blocks
            ):
                return False
    if inside and any(inst.operation.name in {"measure", "reset"} for inst in qc.data):
        return False
    return True
