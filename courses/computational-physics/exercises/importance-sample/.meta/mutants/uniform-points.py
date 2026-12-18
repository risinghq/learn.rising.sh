def importance_integrate(f, p, inverse_cdf, uniforms):
    total = 0.0
    for u in uniforms:
        total += f(u) / p(u)
    return total / len(uniforms)
