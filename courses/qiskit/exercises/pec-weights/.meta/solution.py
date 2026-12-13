def pec_weights(lam):
    s = 1 / (1 - lam)
    b = (1 - s) / 4
    a = s + b
    return a, b


a, b = pec_weights(0.05)
gamma = abs(a) + 3 * abs(b)
print(f"with lam = 0.05: a = {a:.4f}, b = {b:.4f}, γ = {gamma:.4f}")
