def alias(freq, rate):
    folded = freq % rate
    if folded > rate / 2:
        folded = folded - rate / 2
    return float(folded)
