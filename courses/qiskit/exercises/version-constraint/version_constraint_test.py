from version_constraint import constraint


def test_minor_version_of_2_4_0():
    version = "2.4.0"
    got = constraint(version)
    assert got == "qiskit~=2.4.0", f"With version = {version!r}, `constraint` returns {got!r}."


def test_patch_is_dropped():
    version = "2.5.3"
    got = constraint(version)
    assert got == "qiskit~=2.5.0", f"With version = {version!r}, `constraint` returns {got!r}."


def test_two_digit_minor():
    version = "10.12.1"
    got = constraint(version)
    assert got == "qiskit~=10.12.0", f"With version = {version!r}, `constraint` returns {got!r}."
