from importlib.metadata import version

from cite_program import cite_program


def citation(name, package, year):
    return f"IBM Quantum ({year}). {name} (Version {version(package)}) [computer software]. https://quantum.cloud.ibm.com/"


def test_qiskit_ibm_runtime_with_the_installed_version():
    name, package, year = "Qiskit IBM Runtime", "qiskit-ibm-runtime", 2026
    got = cite_program(name, package, year)
    assert got == citation(name, package, year), (
        f"With name = {name!r}, package = {package!r} and year = {year}, `cite_program` returns {got!r}."
    )


def test_other_package():
    name, package, year = "NumPy", "numpy", 2026
    got = cite_program(name, package, year)
    assert got == citation(name, package, year), (
        f"With name = {name!r}, package = {package!r} and year = {year}, `cite_program` returns {got!r}."
    )


def test_other_year():
    name, package, year = "Qiskit IBM Runtime", "qiskit-ibm-runtime", 2031
    got = cite_program(name, package, year)
    assert got == citation(name, package, year), (
        f"With name = {name!r}, package = {package!r} and year = {year}, `cite_program` returns {got!r}."
    )
