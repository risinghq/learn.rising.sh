def alias(freq, rate):
    folded = freq % rate
    if folded > rate / 4:
        folded = rate - folded
    return float(folded)
