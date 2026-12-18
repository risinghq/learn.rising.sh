def heat_step(temps, eta):
    for i in range(1, len(temps) - 1):
        temps[i] = temps[i] + eta * (temps[i + 1] + temps[i - 1] - 2 * temps[i])
    return temps
