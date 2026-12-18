def mc_integrate(f, a, b, uniforms):
    total = 0.0
    for u in uniforms:
        total += f(a + (b - a) * u)
    return (b - a) * total / len(uniforms)
