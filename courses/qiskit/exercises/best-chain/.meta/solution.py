def best_chain(backend, k):
    neighbours = {}
    for (source, target), properties in backend.target["cz"].items():
        neighbours.setdefault(source, {})[target] = properties.error

    best = (float("inf"), None)

    def advance(path, error):
        nonlocal best
        if len(path) == k:
            if error < best[0]:
                best = (error, path)
            return
        for following, cost in neighbours.get(path[-1], {}).items():
            if following not in path:
                advance(path + [following], error + cost)

    for start in neighbours:
        advance([start], 0.0)
    return best[1]
