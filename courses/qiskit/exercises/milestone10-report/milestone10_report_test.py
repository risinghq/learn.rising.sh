from importlib.metadata import version

import numpy as np
from scipy.linalg import expm

from milestone10_report import report

X = np.array([[0, 1], [1, 0]], dtype=complex)
Z = np.diag([1.0, -1.0]).astype(complex)


def on(n, ops):
    """The Kronecker product with ops[q] on qubit q; Qiskit puts qubit 0 on the right."""
    m = np.eye(1, dtype=complex)
    for q in reversed(range(n)):
        m = np.kron(m, ops.get(q, np.eye(2)))
    return m


def links(n, J):
    return sum((J * on(n, {i: Z, i + 1: Z}) for i in range(n - 1)), np.zeros((2**n, 2**n)))


def field(n, h):
    return sum(h * on(n, {i: X}) for i in range(n))


def magnetization(n):
    return sum(on(n, {i: Z}) for i in range(n)) / n


def ising(n, J, h):
    return links(n, J) + field(n, h)


def initial(n):
    psi = np.zeros(2**n, dtype=complex)
    psi[0] = 1
    return psi


def curve(n, U, steps):
    psi, M, values = initial(n), magnetization(n), []
    for _ in range(steps + 1):
        values.append(float(np.real(np.vdot(psi, M @ psi))))
        psi = U @ psi
    return np.array(values)


def exact(n, J, h, dt, steps):
    return curve(n, expm(-1j * dt * ising(n, J, h)), steps)



def trotter(n, J, h, dt, steps):
    return curve(n, expm(-1j * dt * field(n, h)) @ expm(-1j * dt * links(n, J)), steps)


ACKNOWLEDGMENT = (
    "We acknowledge the use of IBM Quantum services for this work. The views expressed are those of the "
    "authors, and do not reflect the official policy or position of IBM or the IBM Quantum team."
)
QPU = {"name": "ibm_fez", "version": "1.2.8", "family": "Heron"}


def table(text):
    rows = []
    for line in text.splitlines():
        cells = [c.strip() for c in line.strip().strip("|").split("|")] if line.startswith("|") else []
        try:
            rows.append([float(c) for c in cells])
        except ValueError:
            continue
    return np.array([r for r in rows if len(r) == 4])


def test_with_a_qpu_parameters_table_versions_and_citations():
    text = report(4, 1.0, 1.0, 2.0, 8, 4000, 7, QPU, 2026)
    assert isinstance(text, str) and text.startswith("# "), f"The report must start with a `# ` title and it starts {str(text)[:30]!r}."
    missing_values = [x for x in (4, 1.0, 2.0, 8, 4000, 7) if str(x) not in text]
    assert not missing_values, f"The report's parameters are missing {missing_values}: N, J, h, T, steps, shots and seed."
    missing = [p for p in ("qiskit", "qiskit-aer", "qiskit-ibm-runtime") if f"{p} {version(p)}" not in text]
    assert not missing, f"The report is missing the versions of {missing}."
    rows = table(text)
    assert rows.shape == (9, 4), f"Your table has {len(rows)} rows of 4 numbers; with 8 steps it has one per instant, from t = 0 to t = T."
    assert np.allclose(rows[:, 0], np.linspace(0, 2, 9), atol=0.006), f"Your t column is {rows[:, 0].tolist()}."
    assert np.allclose(rows[:, 1], exact(4, 1.0, 1.0, 0.25, 8), atol=6e-4), f"Your exact column is {rows[:, 1].tolist()}."
    assert np.allclose(rows[:, 2], trotter(4, 1.0, 1.0, 0.25, 8), atol=6e-4), f"Your Trotter column is {rows[:, 2].tolist()}."
    noise = np.abs(rows[:, 3] - rows[:, 2])
    assert noise.max() < 0.2 and noise.max() > 0.02, f"Your column with noise is {rows[:, 3].tolist()}; simulate with the noise of FakeManilaV2."
    sentence = "In this paper we used `ibm_fez` (v1.2.8), an IBM Quantum Heron processor."
    assert ACKNOWLEDGMENT in text and sentence in text and "IBM Quantum. https://quantum.cloud.ibm.com/, 2026" in text, (
        "Citations are missing: the acknowledgment, the QPU sentence and the reference with the year."
    )


def test_without_a_qpu():
    text = report(3, 0.8, 1.2, 1.5, 3, 2000, 3, None, 2025)
    rows = table(text)
    assert rows.shape == (4, 4) and np.allclose(rows[:, 1], exact(3, 0.8, 1.2, 0.5, 3), atol=6e-4), (
        f"With n = 3, J = 0.8, h = 1.2, T = 1.5, steps = 3 and qpu = None, the exact column of `report` is {rows[:, 1:2].ravel().tolist()}."
    )
    assert "In this paper we used" not in text and "IBM Quantum. https://quantum.cloud.ibm.com/, 2025" in text, (
        f"With qpu = None and year = 2025, the citations of `report` are {text.split('## Citations')[-1].strip()[:200]!r}."
    )
