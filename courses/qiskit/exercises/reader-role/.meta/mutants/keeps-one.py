def reader_role(writer):
    reader = sorted({a for a in writer if a.rsplit(".", 1)[-1] not in ("cancel", "delete", "update")})
    return reader or writer[:1]
