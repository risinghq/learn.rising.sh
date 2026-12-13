from qiskit_ibm_runtime import fake_provider

from citations_section import citations_section

ACKNOWLEDGMENT = (
    "We acknowledge the use of IBM Quantum services for this work. The views expressed are those of the "
    "authors, and do not reflect the official policy or position of IBM or the IBM Quantum team."
)
SENTENCES = {
    "FakeFez": "In this paper we used `fake_fez` (v1.2.8), an IBM Quantum Heron processor.",
    "FakeSherbrooke": "In this paper we used `fake_sherbrooke` (v1.6.58), an IBM Quantum Eagle processor.",
}


def section(names, year):
    return citations_section([getattr(fake_provider, name)() for name in names], year)


def lines(names, year):
    return [
        ACKNOWLEDGMENT,
        *[SENTENCES[name] for name in names],
        f"IBM Quantum. https://quantum.cloud.ibm.com/, {year}",
    ]


def test_acknowledgment_one_sentence_per_qpu_and_the_reference():
    names, year = ["FakeFez", "FakeSherbrooke"], 2026
    got = section(names, year).split("\n")
    assert got == lines(names, year), (
        f"With the backends {names} and year = {year}, `citations_section` returns the lines {got}."
    )


def test_backends_keep_their_order():
    names, year = ["FakeSherbrooke", "FakeFez"], 2031
    got = section(names, year).split("\n")
    assert got == lines(names, year), (
        f"With the backends {names} and year = {year}, `citations_section` returns the lines {got}."
    )


def test_no_backends():
    names, year = [], 2026
    got = section(names, year).split("\n")
    assert got == lines(names, year), (
        f"With the backends {names} and year = {year}, `citations_section` returns the lines {got}."
    )
