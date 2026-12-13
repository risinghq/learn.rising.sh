def reader_role(writer):
    seen = []
    for a in writer:
        if a.rsplit(".", 1)[-1] not in ("cancel", "delete", "update") and a not in seen:
            seen.append(a)
    return seen
