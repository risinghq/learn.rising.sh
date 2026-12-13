from qiskit.quantum_info import PauliLindbladMap, QubitSparsePauli

model = PauliLindbladMap.from_list([("XI", 0.010), ("IZ", 0.005), ("ZZ", 0.002)])
for label in ("ZZ", "XX", "IZ"):
    print(
        f"fidelity of {label}:",
        round(model.pauli_fidelity(QubitSparsePauli.from_label(label)), 5),
    )

# TODO: the cost γ of inverting a layer with this model
layer_gamma = model.inverse().gamma()
print("γ to invert a layer:", round(layer_gamma, 5))

# TODO: bet before reading the line above: will γ be "less than 1" or "greater than 1"?
prediction = "greater than 1"
