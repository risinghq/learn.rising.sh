def importance_integrate(f, p, inverse_cdf, uniforms):
    total = 0.0
    for u in uniforms:
        x = inverse_cdf(u)
        total += f(x) / p(x)
    return total / len(uniforms)
