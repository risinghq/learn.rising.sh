def crank_nicolson_step(temps, eta):
    new = [float(t) for t in temps]
    for i in range(1, len(temps) - 1):
        new[i] = temps[i] + eta * (temps[i + 1] + temps[i - 1] - 2 * temps[i])
    return new
