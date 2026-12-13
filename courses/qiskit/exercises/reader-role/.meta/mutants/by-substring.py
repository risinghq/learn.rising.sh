def reader_role(writer):
    return sorted({a for a in writer if not any(p in a for p in ("cancel", "delete", "update"))})
