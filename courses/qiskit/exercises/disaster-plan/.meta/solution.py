def disaster_plan(down_region, plan, needs_region_qubits, data_residency):
    if needs_region_qubits or data_residency or plan == "Open":
        return "wait"
    other = "eu-de" if down_region == "us-east" else "us-east"
    return f"instance in {other}"
