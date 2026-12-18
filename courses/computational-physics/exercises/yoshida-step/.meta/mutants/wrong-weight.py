def yoshida_step(leapfrog, state, dt):
    w1 = 1 / (2 - 2 ** 0.5)
    w0 = 1 - 2 * w1
    for w in (w1, w0, w1):
        state = leapfrog(state, w * dt)
    return state
