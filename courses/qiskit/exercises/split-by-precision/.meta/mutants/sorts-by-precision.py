def split(pubs):
    groups = {}
    for name, precision in pubs:
        groups.setdefault(precision, []).append(name)
    return [groups[p] for p in sorted(groups)]
