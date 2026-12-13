def pec_weights(lam):
    a, b = 1.0, 0.0  # TODO: solve the two equations
    return a, b


a, b = pec_weights(0.05)
gamma = abs(a) + 3 * abs(b)
print(f"with lam = 0.05: a = {a:.4f}, b = {b:.4f}, γ = {gamma:.4f}")
