from qiskit.quantum_info import PauliLindbladMap

model = PauliLindbladMap.from_list([("XI", 0.010), ("IZ", 0.005), ("ZZ", 0.002)])
layer_gamma = model.inverse().gamma()


def amplify(model, factor):
    """The same model with every rate multiplied by `factor`."""
    return model  # TODO: multiply the rates


amplified = amplify(model, 3)
print("rates:", [round(float(r), 5) for r in amplified.rates])
print(f"γ: {layer_gamma:.5f} → {amplified.inverse().gamma():.5f} (γ³ = {layer_gamma**3:.5f})")
