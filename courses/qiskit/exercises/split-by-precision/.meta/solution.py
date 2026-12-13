def split(pubs):
    groups = {}
    for name, precision in pubs:
        groups.setdefault(precision, []).append(name)
    return list(groups.values())
