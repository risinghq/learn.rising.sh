def heat_step(temps, eta):
    new = temps[:]
    for i in range(1, len(temps) - 1):
        new[i] = temps[i] + eta / 2 * (temps[i + 1] + temps[i - 1] - 2 * temps[i])
    return new
