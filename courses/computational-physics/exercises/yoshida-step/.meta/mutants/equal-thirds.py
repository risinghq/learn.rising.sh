def yoshida_step(leapfrog, state, dt):
    for _ in range(3):
        state = leapfrog(state, dt / 3)
    return state
