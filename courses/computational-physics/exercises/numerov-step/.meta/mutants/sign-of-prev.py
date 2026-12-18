def numerov_step(psi_prev, psi_now, k2_prev, k2_now, k2_next, h):
    c = h * h / 12
    return (
        2 * (1 - 5 * c * k2_now) * psi_now + (1 + c * k2_prev) * psi_prev
    ) / (1 + c * k2_next)
