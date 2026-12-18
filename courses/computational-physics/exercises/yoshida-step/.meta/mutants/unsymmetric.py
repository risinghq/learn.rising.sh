def yoshida_step(leapfrog, state, dt):
    c = 2 ** (1 / 3)
    w1 = 1 / (2 - c)
    w0 = -c / (2 - c)
    for w in (w0, w1, w1):
        state = leapfrog(state, w * dt)
    return state
