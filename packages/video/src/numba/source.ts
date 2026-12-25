/** The function that every scene of this video is about. */
export const ENERGY = `\
def energy(x):
    total = 0.0
    for i in range(len(x)):
        for j in range(i + 1, len(x)):
            total += 1.0 / abs(x[i] - x[j])
    return total`;
