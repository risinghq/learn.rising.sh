def witness(evs, stds):
    total = abs(evs["XX"]) + abs(evs["ZZ"])
    error = stds["XX"] + stds["ZZ"]
    return total, (total - 1) / error


def is_entangled(evs, stds, sigmas=3):
    return witness(evs, stds)[1] >= sigmas
