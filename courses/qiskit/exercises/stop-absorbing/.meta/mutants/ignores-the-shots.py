def best_cut(cuts, shots):
    return min(cuts, key=lambda cut: abs(cut[1]))[0]
