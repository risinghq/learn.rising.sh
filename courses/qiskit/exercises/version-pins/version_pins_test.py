from version_pins import moved

PINS = """# simulation
qiskit==2.6.3

numpy==2.3.1
qiskit-aer==0.17.2
"""


def check(installed, want):
    got = moved(PINS, installed)
    assert got == want, f"With installed = {installed}, `moved` returns {got}."


def test_all_match():
    check({"qiskit": "2.6.3", "numpy": "2.3.1", "qiskit-aer": "0.17.2"}, [])


def test_changed_versions_are_sorted():
    check(
        {"qiskit": "2.2.3", "numpy": "2.3.0", "qiskit-aer": "0.17.2"},
        ["numpy", "qiskit"],
    )


def test_missing_package():
    check({"qiskit": "2.6.3", "numpy": "2.3.1"}, ["qiskit-aer"])


def test_unpinned_package_does_not_count():
    check(
        {"qiskit": "2.6.3", "numpy": "2.3.1", "qiskit-aer": "0.17.2", "rich": "14.0"},
        [],
    )
