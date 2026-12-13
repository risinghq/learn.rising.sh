def reader_role(writer):
    return sorted(
        {a for a in writer if a.rsplit(".", 1)[-1] not in ("cancel", "delete", "update")}
    )
