def shots_for_budget(budget, circuits, run):
    return int((budget - 2) / (circuits * run))
