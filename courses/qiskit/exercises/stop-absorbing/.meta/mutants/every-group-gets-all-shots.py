def best_cut(cuts, shots):
    def squared_error(cut):
        _, bias, variances = cut
        return bias**2 + sum(variances) / shots

    return min(cuts, key=squared_error)[0]
