def disaster_plan(down_region, plan, needs_region_qubits, data_residency):
    if needs_region_qubits or data_residency or plan == "Open":
        return "wait"
    return "instance in eu-de"
