def convolve(signal, kernel):
    result = [0.0] * len(signal)
    for i, s in enumerate(signal):
        for j, k in enumerate(kernel):
            result[(i + j) % len(signal)] += s * k
    return result
