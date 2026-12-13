from qiskit.primitives import StatevectorEstimator


def ideal_value(isa, obs):
    isa_obs = obs[0].apply_layout(isa.layout)
    result = StatevectorEstimator().run([(isa, isa_obs)]).result()
    return float(result[0].data.evs)
