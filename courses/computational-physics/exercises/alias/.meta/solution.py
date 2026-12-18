def alias(freq, rate):
    folded = freq % rate
    if folded > rate / 2:
        folded = rate - folded
    return float(folded)
