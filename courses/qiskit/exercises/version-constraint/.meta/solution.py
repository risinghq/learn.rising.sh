def constraint(version):
    major, minor, _ = version.split(".")
    return f"qiskit~={major}.{minor}.0"
