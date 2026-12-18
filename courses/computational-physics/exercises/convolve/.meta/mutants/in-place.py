def convolve(signal, kernel):
    result = [0.0] * (len(signal) + len(kernel) - 1)
    for i in range(len(signal)):
        for j, k in enumerate(kernel):
            result[i + j] += signal[i] * k
        signal[i] = 0
    return result
