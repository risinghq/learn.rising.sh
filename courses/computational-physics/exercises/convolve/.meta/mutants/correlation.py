def convolve(signal, kernel):
    result = [0.0] * (len(signal) + len(kernel) - 1)
    for i, s in enumerate(signal):
        for j, k in enumerate(kernel):
            result[i + len(kernel) - 1 - j] += s * k
    return result
