def richardson(f, x, h, levels):
    rows = []
    for i in range(levels):
        step = h / (i + 1)
        row = [(f(x + step) - f(x - step)) / (2 * step)]
        for j in range(1, i + 1):
            row.append(row[j - 1] + (row[j - 1] - rows[i - 1][j - 1]) / (4**j - 1))
        rows.append(row)
    return rows[-1][-1]
