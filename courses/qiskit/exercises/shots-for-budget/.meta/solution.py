def shots_for_budget(budget, circuits, run):
    return max(0, int((budget - 2) / (circuits * run)))
