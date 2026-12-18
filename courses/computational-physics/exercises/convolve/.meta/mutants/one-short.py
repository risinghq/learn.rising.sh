def convolve(signal, kernel):
    result = [0.0] * (len(signal) + len(kernel) - 2)
    for i, s in enumerate(signal):
        for j, k in enumerate(kernel):
            if i + j < len(result):
                result[i + j] += s * k
    return result
