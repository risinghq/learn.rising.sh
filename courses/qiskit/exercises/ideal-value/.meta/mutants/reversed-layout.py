from qiskit.primitives import StatevectorEstimator


def ideal_value(isa, obs):
    physical = isa.layout.initial_index_layout(filter_ancillas=True)
    isa_obs = obs.apply_layout(list(reversed(physical)), num_qubits=isa.num_qubits)
    result = StatevectorEstimator().run([(isa, isa_obs)]).result()
    return float(result[0].data.evs)
