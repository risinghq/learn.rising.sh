def isa_observable(isa, observable):
    layout = isa.layout.initial_index_layout(filter_ancillas=True)
    return observable.apply_layout(layout, num_qubits=isa.num_qubits)
