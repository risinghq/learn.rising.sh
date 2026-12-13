from qiskit.primitives import StatevectorEstimator


def ideal_value(isa, obs):
    isa_obs = obs.apply_layout(None, num_qubits=isa.num_qubits)
    result = StatevectorEstimator().run([(isa, isa_obs)]).result()
    return float(result[0].data.evs)
