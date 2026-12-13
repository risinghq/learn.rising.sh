from disaster_plan import disaster_plan


def describe(down_region, plan, qubits, residency):
    return (
        f"With down_region = {down_region!r}, plan = {plan!r}, needs_region_qubits = {qubits}, "
        f"data_residency = {residency}, `disaster_plan` returns"
    )


def test_us_east_goes_down_with_a_paid_plan_and_no_requirements():
    region, plan, qubits, residency = "us-east", "Pay-As-You-Go", False, False
    got = disaster_plan(region, plan, qubits, residency)
    assert got == "instance in eu-de", f"{describe(region, plan, qubits, residency)} {got!r}."


def test_europe_goes_down():
    region, plan, qubits, residency = "eu-de", "Premium", False, False
    got = disaster_plan(region, plan, qubits, residency)
    assert got == "instance in us-east", f"{describe(region, plan, qubits, residency)} {got!r}."


def test_needs_the_qubits():
    region, plan, qubits, residency = "us-east", "Premium", True, False
    got = disaster_plan(region, plan, qubits, residency)
    assert got == "wait", f"{describe(region, plan, qubits, residency)} {got!r}."


def test_data_residency():
    region, plan, qubits, residency = "eu-de", "Flex", False, True
    got = disaster_plan(region, plan, qubits, residency)
    assert got == "wait", f"{describe(region, plan, qubits, residency)} {got!r}."


def test_open_plan_cannot_move():
    region, plan, qubits, residency = "us-east", "Open", False, False
    got = disaster_plan(region, plan, qubits, residency)
    assert got == "wait", f"{describe(region, plan, qubits, residency)} {got!r}."
