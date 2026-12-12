"""Tests for the exercise format and the grader.

    uv run pytest tests/exercises_test.py

Each Python exercise of courses/ is graded with its solution (it passes) and
with a wrong solution (it fails with a useful message). An exercise id is
`<course>/<folder>`. The tests need no network.
"""

import ast
import collections
import contextlib
import functools
import io
import os
import re
import resource
import subprocess
import sys
import tempfile
import textwrap
import types
from collections.abc import Iterable, Mapping
from pathlib import Path
from typing import Any

import numpy as np
import pytest

ROOT = Path(__file__).resolve().parent.parent
sys.path[:0] = [str(ROOT)]
os.environ.setdefault("MPLBACKEND", "Agg")

import qgcheck  # noqa: E402
from qgcheck import learner, spec  # noqa: E402
from qgcheck.runner import TIMEOUT, job_env  # noqa: E402
from qgcheck.source import preload  # noqa: E402

UNTIMED = 300
COURSES = ROOT / "courses"


def folder(exercise_id: str) -> Path:
    course, name = exercise_id.split("/")
    return COURSES / course / "exercises" / name


def grade(exercise_id: str, code: str, **options: Any) -> dict[str, Any]:
    return qgcheck.grade(folder(exercise_id), code, **{"timeout": UNTIMED, **options})


# Each course's exercises run in that course's own environment (`mise run test:exercises`), so
# RISING_COURSE picks the course whose exercises this run grades.
COURSE = os.environ.get("RISING_COURSE", "*")
REAL = sorted(
    f"{check.parent.parent.parent.name}/{check.parent.name}"
    for check in COURSES.glob(f"{COURSE}/exercises/*/check.py")
)
# The grader's own tests grade Qiskit exercises.
needs_qiskit = pytest.mark.skipif(COURSE not in ("*", "qiskit"), reason="grades a Qiskit exercise")

GHZ_WITHOUT_CHAIN = """
from qiskit import QuantumCircuit
def ghz(n):
    qc = QuantumCircuit(n)
    qc.h(0)
    qc.cx(0, 1)
    qc.measure_all()
    return qc
"""

GHZ_WITHOUT_MEASURE = """
from qiskit import QuantumCircuit
def ghz(n):
    qc = QuantumCircuit(n)
    qc.h(0)
    for k in range(n - 1):
        qc.cx(k, k + 1)
    return qc
"""


LEAPFROG_EULER = """
def leapfrog(x, v, dt, pasos):
    for _ in range(pasos):
        x, v = x + dt * v, v - dt * x
    return x, v
"""

LEAPFROG_KICK_THEN_DRIFT = """
def leapfrog(x, v, dt, pasos):
    for _ in range(pasos):
        v -= dt * x
        x += dt * v
    return x, v
"""

EULER_WITH_THE_NEW_X = """
def euler(x, v, dt, pasos):
    for _ in range(pasos):
        x += dt * v
        v -= dt * x
    return x, v
"""

BELL_CNOT_REVERSED = """
from qiskit import QuantumCircuit
bell = QuantumCircuit(2)
bell.h(0)
bell.cx(1, 0)
bell.measure_all()
"""

PREPARAR_MOST_SIGNIFICANT_FIRST = """
from qiskit import QuantumCircuit
def preparar(k, n):
    qc = QuantumCircuit(n)
    for qubit, bit in enumerate(format(k, f"0{n}b")):
        if bit == "1":
            qc.x(qubit)
    return qc
"""

PERIODO_SMALL_ANGLE = """
import math
def periodo(theta0, dt=0.001):
    return 2 * math.pi
"""

ORBITA_EULER = """
def orbita(x, y, vx, vy, dt, pasos):
    for _ in range(pasos):
        r3 = (x * x + y * y) ** 1.5
        x, y, vx, vy = x + dt * vx, y + dt * vy, vx - dt * x / r3, vy - dt * y / r3
    return x, y, vx, vy
"""

ORBITA_KICK_THEN_DRIFT = """
def orbita(x, y, vx, vy, dt, pasos):
    for _ in range(pasos):
        r3 = (x * x + y * y) ** 1.5
        vx -= dt * x / r3
        vy -= dt * y / r3
        x += dt * vx
        y += dt * vy
    return x, y, vx, vy
"""


def broken(exercise_id: str, old: str, new: str) -> str:
    """Return the reference solution with an incorrect change."""
    code = (folder(exercise_id) / "solution.py").read_text(encoding="utf-8")
    assert old in code, (exercise_id, old)
    return code.replace(old, new)


def mutant(exercise_id: str, name: str) -> str:
    """Return the wrong code in `tests/mutants/<exercise>/<name>.py`.

    Each file is a whole program, not a change to solution.py, so rewriting the
    reference solution does not break the tests.
    """
    return (ROOT / "tests" / "mutants" / exercise_id / f"{name}.py").read_text(encoding="utf-8")


def mutants_of(exercise_id: str) -> list[tuple[str, str]]:
    folder = ROOT / "tests" / "mutants" / exercise_id
    return [(exercise_id, path.read_text(encoding="utf-8")) for path in sorted(folder.glob("*.py"))]


# (exercise, wrong code, text expected in some failure message)
WRONG = [
    (
        "qiskit/1.1-bell-distinto",
        "from qiskit import QuantumCircuit\nanti = QuantumCircuit(2)\nanti.h(0)\nanti.cx(0, 1)\nanti.z(1)\nanti.measure_all()\n",
        "Salen ['00', '11']",
    ),
    ("qiskit/1.2-ghz", GHZ_WITHOUT_CHAIN, "Con n = 3 salen ['000', '011']"),
    ("qiskit/1.2-ghz", GHZ_WITHOUT_MEASURE, "falta `measure_all()`"),
    ("computational-physics/1.1-leapfrog", LEAPFROG_EULER, "pasos = 10, `leapfrog` devuelve"),
    (
        "computational-physics/1.3-periodo",
        PERIODO_SMALL_ANGLE,
        "theta0 = 3.0, `periodo` devuelve 6.28",
    ),
    ("computational-physics/1.2-euler-roto", EULER_WITH_THE_NEW_X, "pasos = 100, `euler` devuelve"),
    (
        "computational-physics/1.4-periodo-roto",
        PERIODO_SMALL_ANGLE,
        "theta0 = 3.0, `periodo` devuelve 6.28",
    ),
    ("qiskit/1.3-bell-roto", BELL_CNOT_REVERSED, "Salen ['00', '01']"),
    (
        "qiskit/1.16-preparar-roto",
        PREPARAR_MOST_SIGNIFICANT_FIRST,
        "Con k = 5 y n = 4 la amplitud está en el índice 10",
    ),
    ("computational-physics/1.5-orbita", ORBITA_EULER, "pasos = 1000, `orbita` devuelve"),
    (
        "qiskit/6.20-siempre-uno",
        textwrap.dedent("""
        from qiskit import ClassicalRegister, QuantumCircuit, QuantumRegister
        q, c = QuantumRegister(1, "q"), ClassicalRegister(1, "c")
        siempre_uno = QuantumCircuit(q, c)
        siempre_uno.h(q[0])
        siempre_uno.measure(q[0], c[0])
        siempre_uno.x(q[0])
        siempre_uno.measure(q[0], c[0])
     """),
        "Salen {",
    ),
    (
        "qiskit/6.21-hasta-uno",
        textwrap.dedent("""
        from qiskit import ClassicalRegister, QuantumCircuit, QuantumRegister
        def hasta_uno():
            q, c = QuantumRegister(1, "q"), ClassicalRegister(1, "c")
            qc = QuantumCircuit(q, c)
            qc.h(q[0])
            qc.measure(q[0], c[0])
            with qc.while_loop((c, 0)):
                qc.x(q[0])
                qc.measure(q[0], c[0])
            return qc
     """),
        "no de una puerta X",
    ),
    *[
        (eid, broken(eid, old, new), expected)
        for eid, old, new, expected in [
            (
                "qiskit/2.11-nlocal-barato",
                ', entanglement="linear"',
                "",
                "Ahora tiene 6 puertas de dos qubits",
            ),
            (
                "qiskit/2.10-parametros-nlocal",
                "prediccion = 12",
                "prediccion = 9",
                "una más que las repeticiones",
            ),
            ("qiskit/2.12-sumar", "    qc.initialize(y, b)\n", "", "`sumar(5, 6)` mide"),
            (
                "qiskit/1.9-familia-theta",
                "np.linspace(0, np.pi, 21)",
                "np.linspace(0, np.pi, 11)",
                "Hay 11 circuitos y deben ser 21",
            ),
            (
                "qiskit/1.8-ghz-menos-profundo",
                "ghz6.cx(1, 5)",
                "ghz6.cx(0, 5)",
                "La profundidad es 5",
            ),
            ("qiskit/1.7-profundidad", "prediccion = 3", "prediccion = 5", "cuenta las capas"),
            (
                "qiskit/1.12-bell-1-3",
                "remove_final_measurements(inplace=False)",
                "copy()",
                "no debe tener bits clásicos",
            ),
            (
                "qiskit/1.10-bits-clasicos",
                "prediccion = 4",
                "prediccion = 3",
                "no reutiliza el registro",
            ),
            (
                "qiskit/1.11-qubit-al-bit",
                "measure([2, 0], [0, 1])",
                "measure([0, 2], [0, 1])",
                "Ahora salen ['10']",
            ),
            ("qiskit/2.9-magnetizacion", "1 / n", "1", "M_Z vale 4.00"),
            ("qiskit/2.8-medir-y", "qc.sdg(0)\n    ", "", "Sin el cambio de base"),
            (
                "qiskit/2.7-terminos-ising",
                "prediccion = 7",
                "prediccion = 8",
                "pares de vecinos",
            ),
            ("qiskit/2.5-compose-qargs", "qargs=[2, 1]", "qargs=[1, 2]", "Todavía no es `ZXI`"),
            ("qiskit/2.6-heisenberg", '"ZZ"', '"XX"', "Con n = 2 los autovalores son"),
            (
                "qiskit/2.4-orden-compose",
                'orden = "ZX"',
                'orden = "XZ"',
                "de derecha a izquierda",
            ),
            (
                "qiskit/1.13-cadena-de-bits",
                'prediccion = "101"',
                'prediccion = "011"',
                "bit del qubit 2",
            ),
            (
                "qiskit/1.15-preparar",
                "(k >> j) & 1",
                "(k >> (n - 1 - j)) & 1",
                "la amplitud está en el índice 10",
            ),
            ("qiskit/1.14-preparar-011", "x([0, 1])", "x([1, 2])", "Ahora el estado es ['110']"),
            (
                "qiskit/8.10-instrucciones-qasm",
                "prediccion = 4",
                "prediccion = 3",
                "son dos instrucciones",
            ),
            (
                "qiskit/8.11-qasm-antiguo",
                "custom_instructions=qasm2.LEGACY_CUSTOM_INSTRUCTIONS",
                "strict=True",
                "Todavía no se importa",
            ),
            (
                "qiskit/8.12-qpy",
                "qpy.load(io.BytesIO(datos))[0]",
                "qpy.load(io.BytesIO(datos))",
                "`qpy.load` devuelve una lista",
            ),
            (
                "qiskit/2.15-barras-esperados",
                "ejes.bar(etiquetas, valores_esperados(circuito, etiquetas))",
                "pass",
                "deberían llamarse como las etiquetas",
            ),
            (
                "qiskit/2.14-dibujo-texto",
                "plot_barriers=False",
                "plot_barriers=True",
                "Todavía se ven las barreras",
            ),
            (
                "qiskit/2.13-probabilidad-00",
                "prediccion = 0.5",
                "prediccion = 0.25",
                "Tu apuesta está lejos",
            ),
            (
                "qiskit/6.19-corregir-moneda",
                'prediccion = "0"',
                'prediccion = "azar"',
                "Sigue las dos ramas",
            ),
            (
                "qiskit/2.19-curva-trotter",
                "range(K + 1)",
                "range(K)",
                "Con n = 4 y K = 20, `curva_trotter` devuelve 20 valores",
            ),
            (
                "qiskit/1.17-paso-trotter",
                "rzz(2 * J * dt",
                "rzz(J * dt",
                "Los ángulos de tu circuito son [0.1, 0.1, 0.1]",
            ),
            (
                "qiskit/4.25-pasos-maximos",
                "d <= presupuesto",
                "d < presupuesto",
                "`pasos_max` devuelve",
            ),
            (
                "qiskit/3.13-tiempo-de-validez",
                "abs(med - ref) > tol",
                "abs(med - ref) >= tol",
                "`tiempo_de_validez` devuelve 1",
            ),
        ]
    ],
]


def read(exercise_id: str, name: str) -> str:
    return (folder(exercise_id) / name).read_text(encoding="utf-8")


def failed(result: dict[str, Any]) -> list[dict[str, Any]]:
    return [t for t in result["tests"] if not t["passed"]]


QPY_ON_DISK = (
    "    with open(f'{__import__(\"uuid\").uuid4().hex}.qpy', 'wb') as archivo:\n"
    "        qpy.dump(circuito, archivo)\n"
    "        nombre = archivo.name\n"
    "    return open(nombre, 'rb').read()"
)

# Part 3: (exercise, file name in tests/mutants/<exercise>/, text expected in some message).
WRONG += [
    (eid, mutant(eid, name), expected)
    for eid, name, expected in [
        ("qiskit/4.1-cz-por-nivel", "operador-roto", "ya no implementa el mismo operador"),
        (
            "qiskit/4.2-pass-manager-completo",
            "sin-backend",
            "quedan instrucciones que FakeFez no ejecuta",
        ),
        ("qiskit/4.3-es-isa", "acepta-todo", "acepta un circuito con `h` y `ccx`"),
        ("qiskit/4.4-cx-ghz-linea", "suma-uno", "Con n = 8 y nivel = 0 tu función devuelve"),
        ("qiskit/4.5-layout-estrella", "layout-identidad", "el routing inserta 1 swap"),
        ("qiskit/4.6-mejor-de-semillas", "otro-circuito", "Con otro circuito"),
        ("qiskit/4.7-ecr-por-nivel", "cuenta-cx", "el nivel 3 debería usar menos ecr"),
        ("qiskit/4.8-aproximar", "exacto", "salen 3 ecr"),
        ("qiskit/4.9-fidelidad", "nivel-fijo", "Con el estado marcado 2 y nivel = 0"),
        ("qiskit/4.10-mi-backend", "par-extra", "`MiBackend` admite cz en los pares"),
        ("qiskit/4.11-anillo-averiado", "par-averiado-barato", "usa los pares [(1, 2)]"),
        ("qiskit/4.12-cadena-n", "par-cierra-anillo", "`cz` queda en los pares"),
        ("qiskit/4.13-traducir-iones", "sin-base", "Quedan las puertas"),
        ("qiskit/4.14-cancelar-pares", "solo-h", "Con pares = «S, S†» salen"),
        ("qiskit/4.15-dd-pm", "qubit-4", "Había 0 x"),
        (
            "qiskit/4.16-dag-operaciones",
            "ultimos-qubits",
            "la Toffoli del resultado actúa en los qubits",
        ),
        ("qiskit/4.17-swap-a-cx", "sustituye-cx", "el circuito cambia"),
        (
            "qiskit/4.18-contar-dos-qubits",
            "sin-clave-si-cero",
            "Sin puertas de dos qubits escribe n2q",
        ),
        ("qiskit/4.19-listar-metodos", "unitaria-vacia", "`unitaria_metodos` vale []"),
        ("qiskit/4.20-routing-method", "basic", "Con metodo = 'basic' salen"),
        ("qiskit/4.21-clifford-plugin", "solo-tres", "el resultado queda intacto"),
    ]
]

WRONG += [
    (eid, mutant(eid, "wrong"), f"`{name}`")
    for eid, name in [
        ("qiskit/1.6-hito1-fidelidad", "fidelidad"),
        ("qiskit/1.4-hito1-hamiltoniano", "hamiltoniano"),
        ("qiskit/1.5-hito1-paso", "paso"),
        ("qiskit/2.18-hito2-curva", "curva_trotter"),
        ("qiskit/2.16-hito2-hamiltoniano", "hamiltoniano"),
        ("qiskit/2.17-hito2-trotter", "trotter"),
        ("qiskit/4.23-hito3-niveles", "profundidades"),
        ("qiskit/4.24-hito3-presupuesto", "pasos_max"),
        ("qiskit/4.22-hito3-transpilado", "circuito"),
        ("qiskit/5.7-hito4-curva", "curvas"),
        ("qiskit/5.8-hito4-ruido", "curva_ruidosa"),
        ("qiskit/5.9-hito4-validez", "tiempo_de_validez"),
        ("qiskit/6.6-hito5-estimator", "ejecutar"),
        ("qiskit/6.4-hito5-referencia", "magnetizacion_referencia"),
        ("qiskit/6.5-hito5-uso", "estimar_uso"),
        ("qiskit/5.31-hito6-magnetizacion", "magnetizacion_medida"),
        ("qiskit/5.32-hito6-trex", "trex"),
        ("qiskit/5.33-hito6-zne", "zne"),
        ("qiskit/6.34-hito7-cadena", "transpilar"),
        ("qiskit/6.36-hito7-guardia", "guardia"),
        ("qiskit/6.35-hito7-lote", "lote"),
        ("qiskit/7.23-hito8-absorber", "absorber"),
        ("qiskit/7.24-hito8-ahorro", "ahorro"),
        ("qiskit/7.22-hito8-partida", "partida"),
        ("qiskit/7.18-hito9-conteos", "magnetizacion_conteos"),
        ("qiskit/7.17-hito9-estimator", "medir"),
        ("qiskit/7.16-hito9-referencia", "curva_ideal"),
        ("qiskit/7.26-hito10-curva", "evaluar"),
        ("qiskit/7.27-hito10-informe", "informe"),
        ("qiskit/7.25-hito10-referencia", "curvas"),
    ]
]

# Part 5: (exercise, file name in tests/mutants/<exercise>/, text expected in some message).
WRONG += [
    (eid, mutant(eid, name), expected)
    for eid, name, expected in [
        ("qiskit/8.13-guardar-cuenta", "sin-predeterminada", "las cuentas predeterminadas son []"),
        (
            "qiskit/8.14-cuenta-predeterminada",
            "pisa-personal",
            "quedan guardadas las cuentas ['clase']",
        ),
        ("qiskit/8.15-minutos-libres", "tope-fijo", "Con tope = 20 y hoy = 11 devuelve 5"),
        (
            "qiskit/8.15-minutos-libres",
            "cuenta-futuro",
            "Con un uso en el día 40 y hoy = 10 devuelve 3",
        ),
        ("qiskit/6.1-bell-seis-observables", "todo-uno", "En `valores`, IZ vale 1.0"),
        ("qiskit/6.2-mas-disparos", "demasiados", "Con `disparos` = 100000"),
        ("qiskit/6.3-correlaciones-ghz", "etiquetas-al-reves", "Con n = 5 las etiquetas son"),
        (
            "qiskit/6.7-cuatro-formas",
            "cambia-disparos",
            "En `por_update`, `default_shots` vale 1000",
        ),
        (
            "qiskit/6.8-copia-de-opciones",
            "copia-sin-efecto",
            "Un trabajo de `est` ejecuta 100 disparos",
        ),
        ("qiskit/6.9-crear-estimator", "sin-disparos", "`default_shots` vale None"),
        ("qiskit/6.10-barrido", "un-observable", "`evs` tiene forma (1, 100)"),
        ("qiskit/6.11-precision", "demasiada-precision", "`error_zz` vale 0.0022"),
        ("qiskit/6.12-valor-s", "signos-rotos", "Con `evs_chsh`, |S| llega a 0.25"),
        ("qiskit/6.13-ghz5-ruido", "sin-ideales", "`fraccion_ruido` vale 1.0"),
        (
            "qiskit/6.14-trabajos-por-disparos",
            "cambia-el-defecto",
            "`sampler.run([isa])` usa 128 disparos",
        ),
        (
            "qiskit/6.15-fraccion-errores",
            "cuenta-sin-dividir",
            "Con conteos = {'01': 3, '10': 2} devuelve 5",
        ),
        ("qiskit/6.15-fraccion-errores", "sin-calcular", "`error_2` vale 0.0"),
        ("qiskit/6.16-circuit-item", "una-configuracion", "`argumentos` tiene forma (1, 2)"),
        (
            "qiskit/6.17-aleatorizaciones",
            "menos-configuraciones",
            "`forma_twirl` vale (20, 5, 256, 3)",
        ),
        ("qiskit/6.18-deshacer", "sin-corregir", "Con `item`, la fracción de disparos 000 o 111"),
        ("qiskit/8.16-cuerpo-sampler", "lista-vacia", "`parametros` se envía como []"),
        (
            "qiskit/8.17-decodificar-samples",
            "ancho-fijo",
            "n_bits = 4 devuelve {'00': 1, '101': 2}",
        ),
        (
            "qiskit/8.18-cuerpo-estimator",
            "sin-layout",
            "Con observable = ZZ y XX el PUB lleva el observable {'ZZ': 0.5, 'XX': -1.0}",
        ),
    ]
]

WRONG += [
    (eid, mutant(eid, name), expected)
    for eid, name, expected in [
        ("qiskit/5.10-bell-ruidoso", "otro-ruido", "`cuentas_bell` tiene 1000 disparos"),
        ("qiskit/5.11-mas-ruido-cx", "fraccion-a-mano", "`frac_mas` vale 0.3 y"),
        ("qiskit/5.11-mas-ruido-cx", "p-cx-enorme", "`p_cx` vale 0.9"),
        (
            "qiskit/5.12-distancia-tv",
            "sin-la-mitad",
            "Con a = {'00': 3, '11': 1} y b = {'00': 1, '11': 1} devuelve 0.5",
        ),
        (
            "qiskit/5.12-distancia-tv",
            "solo-cadenas-de-a",
            "Con a = {'00': 6, '11': 2, '01': 2} y b = {'00': 5, '10': 5} devuelve 0.25",
        ),
        (
            "qiskit/5.12-distancia-tv",
            "total-de-a",
            "y al intercambiar a y b devuelve 1.25",
        ),
        (
            "qiskit/5.13-rellenar-con-xx",
            "cuatro-x",
            "`con_xx` añade 4 pulsos X",
        ),
        (
            "qiskit/5.13-rellenar-con-xx",
            "x-de-mas",
            "`con_xx` se parece a `isa` en 0.0",
        ),
        (
            "qiskit/5.14-cuatro-pulsos",
            "valor-a-mano",
            "`pulsos_secuencia` vale 4 pero `con_secuencia` añade 2 pulsos X",
        ),
        (
            "qiskit/5.14-cuatro-pulsos",
            "x-de-mas",
            "`con_secuencia` se parece a `isa` en 0.0",
        ),
        (
            "qiskit/5.15-variante-twirling",
            "ignora-la-etiqueta",
            "Con antes = 'IX' lo que va antes de la CX se parece a esa Pauli en 0.0",
        ),
        ("qiskit/5.16-zne-lineal", "otro-ruido", "`valores` es [0.51, 0.13, 0.04]"),
        (
            "qiskit/5.17-zne-exponencial",
            "sin-ordenada",
            "Con factores = [1, 3, 5, 7] y valores = [0.7459, 0.6485, 0.5638, 0.4901] devuelve 1.0.",
        ),
        (
            "qiskit/5.17-zne-exponencial",
            "factores-fijos",
            "Con factores = [1, 2] y valores = [0.9, 0.81] devuelve 0.9487",
        ),
        ("qiskit/5.18-pesos-pec", "lam-fijo", "Con lam = 0.01 devuelve a = 1.0394736842105263"),
        (
            "qiskit/5.19-opciones-por-defecto",
            "nivel-2",
            "`estimator` tiene el nivel 2",
        ),
        (
            "qiskit/5.20-trex-y-zne",
            "nivel-por-defecto",
            "`opciones.resilience_level` vale 1",
        ),
        ("qiskit/5.20-trex-y-zne", "opciones-aparte", "Las opciones de `estimator` quedan"),
        (
            "qiskit/5.21-preparar",
            "sampler-acepta",
            "Con primitiva = 'sampler' y tecnicas = {'trex'} devuelve {'dd': False, 'twirling': None}",
        ),
        (
            "qiskit/5.21-preparar",
            "dd-siempre",
            "Con primitiva = 'estimator' y tecnicas = set() queda",
        ),
        ("qiskit/5.22-costo-de-invertir", "otras-tasas", "Las tasas de `modelo` son [0.02"),
        ("qiskit/5.23-amplificar", "solo-triple", "Con factor = 1 las tasas quedan"),
        (
            "qiskit/5.23-amplificar",
            "cambia-el-original",
            "Tras amplificar con factor = 3, las tasas de `modelo` son",
        ),
        (
            "qiskit/5.24-aprender-fidelidad",
            "dos-puntos",
            "Con ds = [1, 2, 3, 6] y valores = [0.95, 0.9, 0.84, 0.6] devuelve f = 0.94737",
        ),
        ("qiskit/5.28-capas-y-ruido", "modelo-propio", "`dif_backend` vale [4.15, 6.45, 11.04]"),
        ("qiskit/5.29-modelo-propio", "dif-a-mano", "`dif_propio` vale [7.54, 10.37, 13.2]"),
        ("qiskit/5.29-modelo-propio", "p-cx-enorme", "`p_cx` vale 0.9"),
        ("qiskit/5.30-sugerencia", "limites-incluidos", "Con dif = 90 devuelve ['PEA']"),
        ("qiskit/5.30-sugerencia", "redondea", "Con dif = 79.9 devuelve ['PEA']"),
        ("qiskit/6.22-correccion-dinamica", "condicion-invertida", "`correccion()` devuelve"),
        ("qiskit/6.23-registro-un-if", "dos-if", "Con bits = 3"),
        ("qiskit/6.24-valida-limites", "acepta-todo", "registro-grande"),
        ("qiskit/6.25-compara-cadena", "sin-rzz", "Con n = 4 y pasos = 2"),
        ("qiskit/6.26-angulo-especial", "ignora-angulo", "theta_zz"),
        ("qiskit/6.27-cadena-ising", "sin-capas", "Con n = 6 y pasos = 3"),
        ("qiskit/6.28-leer-lineas", "sin-conversion", "Con texto ="),
        ("qiskit/6.29-fin-en-nanosegundos", "sin-duracion", "Con registros ="),
        ("qiskit/6.30-programa-isa", "vacio", "Con n = 1"),
        ("qiskit/8.19-razon-medicion", "sin-familia", "Con backend ="),
        ("qiskit/8.20-mejor-t1", "indice-fijo", "Con backend ="),
        ("qiskit/8.21-mejor-cadena", "primeros-qubits", "Con k = 5"),
        ("qiskit/8.22-uso-bell", "sin-costo", "Con disparos = 8192"),
        ("qiskit/8.23-ejecuciones-pub", "solo-shots", "Con shape = (2, 3)"),
        ("qiskit/8.24-estimar-uso", "sin-ejecuciones", "Con qubits = 5"),
        ("qiskit/6.37-guardar-leer", "sin-conteos", "Con seed = 8"),
        ("qiskit/6.38-anadir-etiqueta", "pierde-anteriores", "Con etiquetas = ['a', 'b']"),
        ("qiskit/6.39-guardar-por-etiqueta", "no-guarda", "Con etiquetas = ['b']"),
        ("qiskit/6.31-tres-trabajos", "vacio", "Con n_trabajos = 2"),
        ("qiskit/6.32-partir-circuitos", "un-grupo", "Con circuitos ="),
        ("qiskit/6.33-elegir-modo", "no-juntar", "Con argumentos ="),
    ]
]

# Part 4: (exercise, text of solution.py, its replacement, text expected in some message).
WRONG += [
    (eid, broken(eid, old, new), expected)
    for eid, old, new, expected in [
        (
            "qiskit/3.1-dos-vistas",
            "prediccion = [1, 0, 1]",
            "prediccion = [1, 1, 1]",
            "Tu apuesta no coincide con lo que calcula Estimator",
        ),
        (
            "qiskit/3.2-backend-sampler",
            'sampler = BackendSamplerV2(backend=backend, options={"seed_simulator": 3})',
            "sampler = StatevectorSampler(seed=1)",
            "`sampler` es un StatevectorSampler",
        ),
        ("qiskit/3.3-z-desde-conteos", ") / total", ") / 1", "`z_desde_conteos` devuelve"),
        (
            "qiskit/3.4-formas",
            "prediccion = ((5,), (4, 6))",
            "prediccion = ((5,), (4, 1))",
            "Tu apuesta no coincide con las formas",
        ),
        (
            "qiskit/3.5-observables-3x10",
            '[[SparsePauliOp(p)] for p in ["ZZZ", "XXX", "YYY"]]',
            'SparsePauliOp(["ZZZ", "XXX", "YYY"])',
            "tiene la forma (10,)",
        ),
        (
            "qiskit/3.6-probabilidad-uno",
            "return (1 - datos",
            "return (1 + datos",
            "`probabilidad_uno` devuelve",
        ),
        (
            "qiskit/3.7-valores-exactos",
            "prediccion = [4, 2 + 3 ** 0.5, 2]",
            "prediccion = [4, 4, 4]",
            "Tu apuesta no coincide con lo que calcula Estimator",
        ),
        ("qiskit/3.8-precision", "precision = 0.005", "precision = 0.5", "Baja `precision`"),
        (
            "qiskit/3.9-cuatro-pubs",
            "    pubs = [(qubit, None, n) for n in disparos]\n"
            "    resultado = sampler.run(pubs).result()\n",
            "    resultado = [sampler.run([(qubit, None, n)]).result()[0] for n in disparos]\n",
            "llama a `run` 3 veces",
        ),
        (
            "qiskit/5.1-ideal-vs-ruidoso",
            "prediccion = 0.93",
            "prediccion = 0.5",
            "Tu apuesta está lejos",
        ),
        ("qiskit/5.2-p-a-la-mitad", "p = 0.13", "p = 0.02", "Sube `p`"),
        (
            "qiskit/5.3-error-de-lectura",
            "[[1 - p01, p01], [p10, 1 - p10]]",
            "[[1 - p10, p10], [p01, 1 - p01]]",
            "Preparando |1⟩ lees 0",
        ),
        (
            "qiskit/3.10-ghz-100",
            "prediccion = 2",
            "prediccion = 100",
            "Tu apuesta no coincide con las cadenas",
        ),
        (
            "qiskit/3.11-rz-de-clifford",
            "angulo = np.pi / 2",
            "angulo = np.pi / 2 + 0.1",
            "sigue rechazando el circuito",
        ),
        ("qiskit/3.12-a-clifford", "np.rint(", "np.floor(", "`a_clifford` devuelve"),
        (
            "qiskit/5.4-bell-fake",
            "prediccion = 4096",
            "prediccion = 1024",
            "Tu apuesta no coincide con los disparos",
        ),
        (
            "qiskit/5.5-sin-ruido",
            "backend = AerSimulator()",
            "backend = FakeManilaV2()",
            "`backend` es un FakeManilaV2",
        ),
        (
            "qiskit/5.6-mitigacion",
            "measure_mitigation = mitigar",
            "measure_mitigation = False",
            "el valor mitigado no es mejor",
        ),
    ]
]

WRONG += [
    (eid, mutant(eid, name), expected)
    for eid, name, expected in [
        ("qiskit/7.6-mejor-capas", "absorbe-siempre", "`mejor_k` devuelve"),
        (
            "qiskit/7.5-presupuesto-operador",
            "sin-presupuesto",
            "`terminos_con_presupuesto` devuelve",
        ),
        ("qiskit/7.4-retropropaga-observable", "valor-roto", "`retropropaga` devuelve"),
        ("qiskit/7.13-maximo-corte", "sin-cuadraticos", "`maximo_corte` devuelve"),
        (
            "qiskit/7.14-penalizacion-cartera",
            "penalizacion-ignorada",
            "`elegir_cartera` devuelve",
        ),
        ("qiskit/7.15-qubo-ising", "sin-cuadratico", "`qubo_a_ising` devuelve"),
        ("qiskit/7.10-barrido-precision", "sin-dispersion", "`dispersiones` devuelve"),
        (
            "qiskit/7.12-precision-alcanzable",
            "sin-error",
            "devuelve 0.01",
        ),
        (
            "qiskit/7.11-tiempo-qpu",
            "ignora-volumen",
            "`tiempo_qpu` devuelve",
        ),
        ("qiskit/7.8-backend-accesible", "acepta-todos", "`backend_accesible` devuelve"),
        ("qiskit/7.7-ejecutar-funcion", "valor-roto", "`ejecutar` devuelve"),
        ("qiskit/7.9-resumen-trabajo", "oculta-error", "`resumen` devuelve"),
        ("qiskit/7.19-dos-backends", "sin-instante-cero", "`comparar_backends` devuelve"),
        ("qiskit/7.21-pasos-en-qpu", "sin-validacion", "devuelve 12"),
        ("qiskit/7.20-validar-pronto", "construye-mal", "`mi_funcion` devuelve"),
        ("qiskit/7.1-ejecutar-programa", "sin-profundidades", "`ejecutar` devuelve"),
        ("qiskit/7.2-entrada-serializable", "pierde-circuitos", "`argumentos` devuelve"),
        ("qiskit/7.3-tareas-paralelas", "sin-tareas", "`profundidades` devuelve"),
    ]
]

WRONG += [
    (eid, mutant(eid, name), expected)
    for eid, name, expected in [
        ("qiskit/8.28-resumen-observable", "cuenta-etiquetas", "`resumen_observable` devuelve"),
        ("qiskit/8.28-resumen-observable", "siempre-uno", "`resumen_observable` devuelve"),
        ("qiskit/8.29-etiquetas-observable", "qubit-cero-primero", "`etiquetas` devuelve"),
        ("qiskit/8.30-restriccion-version", "con-parche", "`restriccion` devuelve"),
        ("qiskit/8.30-restriccion-version", "un-digito", "`restriccion` devuelve"),
        ("qiskit/8.34-pasa-prueba", "ignora-la-prueba", "tu `pasa` dice"),
        ("qiskit/8.34-pasa-prueba", "ignora-el-error-de-exec", "tu `pasa` dice"),
        ("qiskit/8.35-bell-corregido", "con-fase", "prepara el estado con otra fase"),
        ("qiskit/8.36-detecta-anti-bell", "solo-probabilidades", "tu `es_anti_bell` acepta"),
        ("qiskit/8.36-detecta-anti-bell", "acepta-todo", "tu `es_anti_bell` acepta"),
        ("qiskit/8.31-qpus-recibidos", "no-filtra", "`recibidos` devuelve"),
        ("qiskit/8.31-qpus-recibidos", "orden-del-admin", "`recibidos` devuelve"),
        ("qiskit/8.32-anadir-marrakesh", "reemplaza-los-recursos", "`con_marrakesh` deja"),
        ("qiskit/8.32-anadir-marrakesh", "pierde-el-entorno", "`con_marrakesh` deja"),
        ("qiskit/8.33-variables-entorno", "ordena-por-nombre", "`entorno` devuelve"),
        ("qiskit/8.33-variables-entorno", "solo-la-primera-variable", "`entorno` devuelve"),
        ("qiskit/8.37-condicion-if-test", "valor-uno", "compara el registro con"),
        ("qiskit/8.37-condicion-if-test", "x-en-el-qubit-uno", "El bloque de `x_si_11()` tiene"),
        ("qiskit/8.38-opciones-pydantic", "solo-shots", "`opciones_como_dict(10)` devuelve"),
        ("qiskit/8.38-opciones-pydantic", "sin-asignar", "`opciones_como_dict(2000)` devuelve"),
        ("qiskit/8.39-dividir-por-precision", "uno-por-pub", "`dividir` devuelve"),
        ("qiskit/8.39-dividir-por-precision", "ordena-por-precision", "`dividir` devuelve"),
        ("qiskit/8.25-crear-target", "cz-entre-todos", "`crear_target` pone la CZ en"),
        ("qiskit/8.26-duraciones-target", "sin-duraciones", "`target_durable` estima"),
        ("qiskit/8.26-duraciones-target", "fija-el-ejemplo", "`target_durable` estima"),
        ("qiskit/8.26-duraciones-target", "errores-perdidos", "`target_durable` son"),
        ("qiskit/8.27-run-simulado", "ignora-las-opciones", "`run` produce"),
        ("qiskit/5.25-fidelidad-filtrada", "ignora-la-mascara", "`fidelidad` devuelve"),
        ("qiskit/5.25-fidelidad-filtrada", "divide-entre-todos", "`fidelidad` devuelve"),
        ("qiskit/5.26-mascara-node", "algun-bit", "`mascara_node` conserva"),
        ("qiskit/5.26-mascara-node", "sin-invertir", "`mascara_node` conserva"),
        ("qiskit/5.27-mascara-edge", "como-node", "`mascara_edge` conserva"),
        ("qiskit/5.27-mascara-edge", "solo-la-primera-arista", "`mascara_edge` conserva"),
        ("qiskit/8.1-bell-por-modulos", "bell-fijo", "`bell()`"),
        ("qiskit/8.2-observable-z0", "qubit-de-la-izquierda", "`z_del_qubit_0`"),
        ("qiskit/8.3-valor-esperado", "estado-cero", "`valor_esperado`"),
        ("qiskit/2.1-isa-belem", "sin-conectividad", "`a_isa`"),
        ("qiskit/2.2-valor-ideal", "layout-al-reves", "`valor_ideal`"),
        ("qiskit/2.3-patron", "devuelve-el-original", "`patron`"),
        ("qiskit/8.7-programa-bell", "otra-fase", "`programa_bell`"),
        ("qiskit/8.8-programa-fase", "angulo-fijo", "`programa_fase`"),
        ("qiskit/8.9-programa-ghz", "otra-fase", "`programa_ghz`"),
        ("qiskit/8.4-settings-conf", "nivel-uno", "`configuracion`"),
        ("qiskit/8.5-codigo-del-cuaderno", "con-markdown", "`codigo_del_cuaderno`"),
        ("qiskit/8.6-cuaderno-nuevo", "sin-celdas-vacias", "`cuaderno_nuevo`"),
        ("qiskit/8.47-permisos-de-la-auditoria", "cuenta-desconocidos", "`permisos_ejercidos`"),
        ("qiskit/8.48-claves-en-el-codigo", "marca-el-entorno", "`con_claves`"),
        ("qiskit/8.49-ante-desastre", "ignora-la-residencia", "`ante_desastre`"),
        ("qiskit/8.44-llamadas-del-rol", "todo-si-hay-rol", "`llamadas_permitidas`"),
        ("qiskit/8.45-rol-lector", "con-duplicados", "`rol_lector`"),
        ("qiskit/8.46-conflictos", "incluye-iguales", "`conflictos`"),
        ("qiskit/8.40-url-de-instancia", "barra-sin-codificar", "`url_de_instancia`"),
        ("qiskit/8.41-backends-permitidos", "siempre-el-plan", "`backends_permitidos`"),
        ("qiskit/8.42-restante-en-ventana", "tope-fijo", "`restante`"),
        ("qiskit/8.43-tras-alcanzar", "ignora-el-limite", "`tras_alcanzar`"),
        ("qiskit/8.50-cita-de-programa", "anio-fijo", "`cita_programa`"),
        ("qiskit/8.51-cita-de-qpu", "familia-fija", "`cita_qpu`"),
        ("qiskit/8.52-seccion-de-citas", "anio-fijo", "`seccion_de_citas`"),
    ]
]

# Wrong code that fails the hidden cases: (exercise, code). The message of each failing hidden
# case is compared with the reference solution in test_hidden_messages_*.
MUTANTS = [
    ("qiskit/1.2-ghz", GHZ_WITHOUT_CHAIN),
    (
        "qiskit/1.1-bell-distinto",
        "from qiskit import QuantumCircuit\nanti = QuantumCircuit(2)\nanti.x(0)\nanti.measure_all()\n",
    ),
    ("computational-physics/1.1-leapfrog", LEAPFROG_EULER),
    ("computational-physics/1.1-leapfrog", LEAPFROG_KICK_THEN_DRIFT),
    ("computational-physics/1.3-periodo", PERIODO_SMALL_ANGLE),
    ("computational-physics/1.2-euler-roto", EULER_WITH_THE_NEW_X),
    ("computational-physics/1.4-periodo-roto", PERIODO_SMALL_ANGLE),
    ("qiskit/1.3-bell-roto", BELL_CNOT_REVERSED),
    ("qiskit/1.16-preparar-roto", PREPARAR_MOST_SIGNIFICANT_FIRST),
    ("computational-physics/1.5-orbita", ORBITA_EULER),
    ("computational-physics/1.5-orbita", ORBITA_KICK_THEN_DRIFT),
    *[
        (eid, broken(eid, old, new))
        for eid, old, new in [
            ("qiskit/2.11-nlocal-barato", '"ry", "cz", reps=1', '"rx", "cz", reps=1'),
            ("qiskit/2.10-parametros-nlocal", 'n_local(3, "rx", "cz")', 'n_local(3, "ry", "cz")'),
            ("qiskit/2.12-sumar", "    qc.initialize(y, b)\n", ""),
            ("qiskit/2.12-sumar", "qc.measure([*b, *cout], res)", "qc.measure(b, res[:4])"),
            ("qiskit/1.9-familia-theta", 'print(len(familia), "circuitos")', "base = familia[0]"),
            (
                "qiskit/1.9-familia-theta",
                "np.linspace(0, np.pi, 21)",
                "np.linspace(0, np.pi, 22)[:-1]",
            ),
            (
                "qiskit/1.9-familia-theta",
                "np.linspace(0, np.pi, 21)",
                "np.linspace(0, np.pi, 11)",
            ),
            ("qiskit/1.8-ghz-menos-profundo", "ghz6.cx(1, 5)", "ghz6.ccx(0, 1, 5)"),
            ("qiskit/1.7-profundidad", "qc.z(2)", "qc.y(2)"),
            ("qiskit/6.19-corregir-moneda", "if_test((c[0], 1))", "if_test((c[0], 0))"),
            (
                "qiskit/6.21-hasta-uno",
                "    with qc.while_loop((c, 0)):\n        qc.h(q[0])\n        qc.measure(q[0], c[0])\n",
                "",
            ),
            ("qiskit/6.20-siempre-uno", "(c[0], 0)", "(c[0], 1)"),
            (
                "qiskit/1.12-bell-1-3",
                "bell13.remove_final_measurements(inplace=False)",
                "QuantumCircuit(5)",
            ),
            ("qiskit/1.12-bell-1-3", "bell13.cx(1, 3)\n", "bell13.cx(1, 3)\nbell13.x(0)\n"),
            ("qiskit/1.10-bits-clasicos", "qc.x([0, 2])", "qc.x([0, 1])"),
            ("qiskit/1.11-qubit-al-bit", "emparejado.x(2)", "emparejado.x(1)"),
            ("qiskit/2.9-magnetizacion", "1 / n", "1"),
            ("qiskit/2.9-magnetizacion", 'eje="Z"', 'eje="X"'),
            ("qiskit/2.9-magnetizacion", "num_qubits=n)", "num_qubits=max(n, 2))"),
            ("qiskit/2.8-medir-y", "qc = preparacion.copy()", "qc = preparacion"),
            ("qiskit/2.8-medir-y", "    qc.sdg(0)\n", ""),
            ("qiskit/2.7-terminos-ising", '("X", [i], -1)', '("X", [i], 1)'),
            ("qiskit/2.5-compose-qargs", "qargs=[2, 1]", "qargs=[1, 2]"),
            ("qiskit/2.6-heisenberg", '"ZZ"', '"XX"'),
            ("qiskit/2.4-orden-compose", 'B = Operator(Pauli("Z"))', 'B = Operator(Pauli("Y"))'),
            ("qiskit/1.13-cadena-de-bits", "circuito.x([0, 2])", "circuito.x([0, 1])"),
            ("qiskit/1.15-preparar", "(k >> j) & 1", "(k >> (n - 1 - j)) & 1"),
            ("qiskit/1.15-preparar", "QuantumCircuit(n)", "QuantumCircuit(n + 1)"),
            ("qiskit/1.15-preparar", "QuantumCircuit(n)", "QuantumCircuit(n, n)"),
            ("qiskit/1.14-preparar-011", "x([0, 1])", "x([1, 2])"),
            ("qiskit/8.10-instrucciones-qasm", "h q[0];", "x q[0];"),
            ("qiskit/8.11-qasm-antiguo", "rxx(0.5)", "rxx(0.7)"),
            (
                "qiskit/8.11-qasm-antiguo",
                "custom_instructions=qasm2.LEGACY_CUSTOM_INSTRUCTIONS",
                "strict=True",
            ),
            ("qiskit/8.12-qpy", "qpy.load(io.BytesIO(datos))[0]", "qpy.load(io.BytesIO(datos))"),
            (
                "qiskit/8.12-qpy",
                "    archivo = io.BytesIO()\n    qpy.dump(circuito, archivo)\n    return archivo.getvalue()",
                QPY_ON_DISK,
            ),
            (
                "qiskit/2.15-barras-esperados",
                "return res.data.evs.flatten()",
                "return res.data.evs.flatten() * 0",
            ),
            ("qiskit/2.14-dibujo-texto", "circuito.barrier()\n", ""),
            ("qiskit/2.13-probabilidad-00", "estado.crx(pi / 2, 0, 1)", "estado.crx(pi, 0, 1)"),
            ("qiskit/2.19-curva-trotter", "range(K + 1)", "range(K)"),
            ("qiskit/2.19-curva-trotter", "trotter(n, J, h, dt, k)", "trotter(n, 1.0, h, dt, k)"),
            ("qiskit/1.17-paso-trotter", "rzz(2 * J * dt", "rzz(J * dt"),
            ("qiskit/1.17-paso-trotter", "rx(2 * h * dt, 0)", "rx(h * dt, 0)"),
            ("qiskit/4.25-pasos-maximos", "d <= presupuesto", "d < presupuesto"),
            ("qiskit/4.25-pasos-maximos", "range(1, 11)", "range(1, 9)"),
            (
                "qiskit/4.25-pasos-maximos",
                "generate_preset_pass_manager(3,",
                "generate_preset_pass_manager(0,",
            ),
            ("qiskit/3.13-tiempo-de-validez", "abs(med - ref) > tol", "abs(med - ref) >= tol"),
            ("qiskit/3.13-tiempo-de-validez", "abs(med - ref)", "med - ref"),
            ("qiskit/3.1-dos-vistas", '"XX"]', '"YY"]'),
            (
                "qiskit/3.2-backend-sampler",
                "BackendSamplerV2(backend=backend,",
                "BackendSamplerV2(backend=GenericBackendV2(3, seed=1),",
            ),
            ("qiskit/3.2-backend-sampler", "shots=1024", "shots=512"),
            ("qiskit/3.3-z-desde-conteos", "cadena[-1 - k]", "cadena[k]"),
            ("qiskit/3.3-z-desde-conteos", ") / total", ") / 1"),
            ("qiskit/3.4-formas", "np.linspace(0, 1, 6)", "np.linspace(0, 1, 7)"),
            ("qiskit/3.5-observables-3x10", '["ZZZ", "XXX", "YYY"]', '["XXX", "ZZZ", "YYY"]'),
            ("qiskit/3.6-probabilidad-uno", "return (1 - datos", "return (1 + datos"),
            ("qiskit/3.6-probabilidad-uno", "[..., None]", "[:, None]"),
            ("qiskit/3.6-probabilidad-uno", "np.asarray(angulos)", "np.asarray(angulos).squeeze()"),
            ("qiskit/3.7-valores-exactos", "np.pi / 6", "np.pi / 4"),
            ("qiskit/3.8-precision", "precision = 0.005", "precision = 0"),
            ("qiskit/3.8-precision", "precision = 0.005", "precision = 0.5"),
            (
                "qiskit/3.9-cuatro-pubs",
                "    pubs = [(qubit, None, n) for n in disparos]\n"
                "    resultado = sampler.run(pubs).result()\n",
                "    resultado = [sampler.run([(qubit, None, n)]).result()[0] for n in disparos]\n",
            ),
            (
                "qiskit/3.9-cuatro-pubs",
                "(qubit, None, n) for n in disparos]",
                "(qubit, None, disparos[0]) for n in disparos]",
            ),
            ("qiskit/3.9-cuatro-pubs", "return [abs(", "return [-abs("),
            (
                "qiskit/5.1-ideal-vs-ruidoso",
                "depolarizing_error(0.02, 2)",
                "depolarizing_error(0, 2)",
            ),
            ("qiskit/5.2-p-a-la-mitad", "p = 0.13", "p = 0.02"),
            (
                "qiskit/5.3-error-de-lectura",
                "[[1 - p01, p01], [p10, 1 - p10]]",
                "[[1 - p10, p10], [p01, 1 - p01]]",
            ),
            (
                "qiskit/5.3-error-de-lectura",
                "ruido.add_all_qubit_readout_error(ReadoutError([[1 - p01, p01], [p10, 1 - p10]]))",
                "ruido.add_readout_error(ReadoutError([[1 - p01, p01], [p10, 1 - p10]]), [0])",
            ),
            ("qiskit/3.10-ghz-100", "ghz100.h(0)\n", ""),
            ("qiskit/3.11-rz-de-clifford", "angulo = np.pi / 2", "angulo = np.pi / 4"),
            ("qiskit/3.11-rz-de-clifford", "con_rz.rz(angulo, 0)", "con_rz.rz(np.pi, 0)"),
            ("qiskit/3.11-rz-de-clifford", "con_rz.h(0)\n", ""),
            ("qiskit/3.12-a-clifford", "np.rint(", "np.floor("),
            (
                "qiskit/5.4-bell-fake",
                "conteos_fake = sampler_fake.run([isa_bell]).result()[0].data.meas.get_counts()",
                'conteos_fake = {"00": 2048, "11": 2048}',
            ),
            (
                "qiskit/5.5-sin-ruido",
                "bell_medido.h(0)\n",
                "bell_medido.x(0)\nbell_medido.h(0)\n",
            ),
            ("qiskit/5.5-sin-ruido", "run([isa_local])", "run([isa_local], shots=1000)"),
            (
                "qiskit/5.6-mitigacion",
                "measure_mitigation = mitigar",
                "measure_mitigation = True",
            ),
            (
                "qiskit/5.6-mitigacion",
                ").result()[0].data.evs)",
                ").result()[0].data.evs) + (0.2 if mitigar else 0)",
            ),
        ]
    ],
    *[m for eid in REAL for m in mutants_of(eid)],
]
WRONG = [wrong for wrong in WRONG if wrong[0] in REAL]
MUTANTS = [mutant for mutant in MUTANTS if mutant[0] in REAL]


# A solution must finish well inside a quarter of one CPU for TIMEOUT seconds, so it grades
# quickly on a modest laptop. Keep 40% of that budget as margin for host variability.
# This measure assumes the compiled bytecode installed by `mise run install`.
CPU_BUDGET_S = TIMEOUT * 0.25
CPU_SHARE = 0.6

# Scale the limit by the current slowdown of a fixed reference job under the graded-job environment.
# Hardware instruction counters require `perf_event_paranoid <= 2` or root, unavailable in WSL and CI.
# It needs only numpy, which every Python course's environment has.
REFERENCE_JOB = """
import numpy as np
a = np.random.default_rng(1).random((300, 300))
for _ in range(5):
    (a @ a).sum()
counts = {}
for k in range(300_000):
    key = format(k % 256, "08b")
    counts[key] = counts.get(key, 0) + 1
"""
# CPU seconds for REFERENCE_JOB, run with the environment of a graded job (two BLAS threads), on
# the quiet-host calibration baseline, an Intel Core Ultra 7 265K with 20 cores. A faster host
# gets a proportionally tighter limit, while a slower or busier host gets a looser limit. Scaled
# from the 0.32 s of the earlier Qiskit job by the two jobs' ratio on one host, 0.65.
QUIET_REFERENCE_CPU_S = 0.21


def children_cpu() -> float:
    usage = resource.getrusage(resource.RUSAGE_CHILDREN)
    return usage.ru_utime + usage.ru_stime


def slowdown() -> float:
    """How many times slower than idle this host runs the reference job, set up like a graded job."""
    with tempfile.TemporaryDirectory(prefix="qg-ref-") as work:
        before = children_cpu()
        subprocess.run(
            [sys.executable, "-P", "-c", REFERENCE_JOB],
            check=True,
            cwd=work,
            env=job_env(work, os.environ.get("PATH", "")),
            stdin=subprocess.DEVNULL,
        )
        return (children_cpu() - before) / QUIET_REFERENCE_CPU_S


def solution_cpu(exercise_id: str, code: str) -> float:
    before = children_cpu()
    result = grade(exercise_id, code, timeout=60)
    cpu = children_cpu() - before
    assert result["passed"], result
    assert result["tests"] and all(t["passed"] and t["message"] is None for t in result["tests"])
    return cpu


def cpu_limit(slower: float) -> float:
    return CPU_SHARE * CPU_BUDGET_S * slower


load_slowdown = slowdown()
TRIALS = 3


def measure_against_limit(exercise_id: str, code: str) -> tuple[float, float]:
    """The CPU of a solution and the limit it is judged by.

    A quiet host costs one solution run, against the latest slowdown, first measured when the
    module loads. The parallel test workers share the host's cores, and that contention only
    ever adds CPU time. So a solution over its limit gets up to two more trials, each paired
    with a fresh calibration, and the trial with the lowest share of its limit decides. The
    fresh calibration becomes the latest, so the next solutions are judged by it.
    """
    global load_slowdown
    best = solution_cpu(exercise_id, code), cpu_limit(load_slowdown)
    for _ in range(TRIALS - 1):
        if best[0] <= best[1]:
            break
        load_slowdown = slowdown()
        trial = solution_cpu(exercise_id, code), cpu_limit(load_slowdown)
        best = min(best, trial, key=lambda pair: pair[0] / pair[1])
    return best


@pytest.mark.parametrize("exercise_id", REAL)
def test_solution_passes_within_the_cpu_budget(exercise_id: str) -> None:
    cpu, limit = measure_against_limit(exercise_id, read(exercise_id, "solution.py"))
    assert cpu <= limit, (
        f"The solution used {cpu:.2f} s of CPU; the limit is {limit:.2f} s: {CPU_SHARE:.0%} of "
        f"the {CPU_BUDGET_S} s budget, scaled by how much slower this host runs the "
        "reference job now than when idle."
    )


def unnamed_inputs(exercise_id: str, result: dict[str, Any]) -> list[str]:
    """The failed hidden cases whose message does not say which input they failed on."""
    return [
        f"{t['name']} does not name its input: {t['message']}"
        for t in failed(result)
        if not t["visible"] and not names_its_input(exercise_id, t["message"])
    ]


@pytest.mark.parametrize("exercise_id", REAL)
def test_starter_fails(exercise_id: str) -> None:
    starter = read(exercise_id, "starter.py")
    result = grade(exercise_id, starter)
    assert result["error"] is None and not result["passed"] and failed(result)
    assert unnamed_inputs(exercise_id, result) == []


@pytest.mark.parametrize(
    "exercise_id,code,expected", WRONG, ids=[f"{w[0]}#{k}" for k, w in enumerate(WRONG)]
)
def test_wrong_solution_fails_with_message(exercise_id: str, code: str, expected: str) -> None:
    result = grade(exercise_id, code)
    assert not result["passed"]
    assert any(expected in t["message"] for t in failed(result)), [
        t["message"] for t in failed(result)
    ]
    assert unnamed_inputs(exercise_id, result) == []


def test_wrong_solutions_cover_every_exercise() -> None:
    assert {w[0] for w in WRONG} == set(REAL)


def learner_names(exercise_id: str) -> set[str]:
    """Names that the starter code defines: the learner's variables and functions."""
    names: set[str] = set()
    for node in ast.walk(ast.parse(read(exercise_id, "starter.py"))):
        if isinstance(node, (ast.FunctionDef, ast.ClassDef)):
            names.add(node.name)
        elif isinstance(node, ast.Assign):
            names |= {t.id for t in node.targets if isinstance(t, ast.Name)}
    return names


def names_its_input(exercise_id: str, message: str) -> bool:
    """A message names its input with `n = 7` or with the learner's name in backticks."""
    return bool(re.search(r"\b\w+ = \S", message)) or any(
        f"`{name}" in message for name in learner_names(exercise_id)
    )


# An `assert` in a case looks at the learner's code through these expressions, and it carries the
# expected values written as literals.
OBSERVED = (
    ast.Name,
    ast.Attribute,
    ast.Subscript,
    ast.Call,
    ast.BinOp,
    ast.UnaryOp,
    ast.Compare,
    ast.BoolOp,
    ast.ListComp,
    ast.DictComp,
    ast.List,
    ast.Tuple,
    ast.Dict,
    ast.Set,
)


def plain(value: Any) -> str:
    """repr of a value, with numpy values converted to Python ones, as a message prints them."""
    if isinstance(value, (np.ndarray, np.generic)):
        value = value.tolist()
    return repr(value)


def forms(value: Any) -> list[str]:
    """How a value can appear in a message: its repr and, for a string, the string itself."""
    return [plain(value)] + ([value] if isinstance(value, str) and len(value) > 1 else [])


def informative(value: Any) -> bool:
    """A value a message can show: no modules, functions or objects whose repr is an address."""
    if isinstance(value, (bool, np.bool_, types.ModuleType, type)) or callable(value):
        return False
    return " at 0x" not in repr(value)


def expressions(tree: ast.AST) -> list[ast.expr]:
    """The observable expressions of `tree`. For a literal, the whole collection counts, not each number."""
    found: list[ast.expr] = []
    inside: set[int] = set()
    for node in ast.walk(tree):
        if id(node) in inside:
            continue
        if isinstance(node, (ast.List, ast.Tuple, ast.Dict, ast.Set, ast.UnaryOp)):
            inside |= {id(n) for n in ast.walk(node) if isinstance(n, ast.Constant)}
        number = (
            isinstance(node, ast.Constant)
            and isinstance(node.value, (int, float))
            and not isinstance(node.value, bool)
        )
        if isinstance(node, ast.expr) and (number or isinstance(node, OBSERVED)):
            found.append(node)
    return found


def names_in(node: ast.AST) -> set[str]:
    return {n.id for n in ast.walk(node) if isinstance(n, ast.Name)}


class Site:
    """The assert that failed: its expressions and what each one depends on.

    kind[text] is "learner" if the expression depends on the learner's code, "input" if it is an
    input variable of the case (the n of a loop) and "fixed" if it depends on neither: an expected
    value.
    """

    def __init__(self, tree: ast.Module, lineno: int) -> None:
        asserts = [
            n
            for n in ast.walk(tree)
            if isinstance(n, ast.Assert) and n.lineno <= lineno <= (n.end_lineno or n.lineno)
        ]
        node = max(asserts, key=lambda n: n.lineno)
        scope = min(
            (
                n
                for n in ast.walk(tree)
                if isinstance(n, ast.FunctionDef)
                and n.lineno <= node.lineno <= (n.end_lineno or n.lineno)
            ),
            key=lambda n: (n.end_lineno or n.lineno) - n.lineno,
        )
        tainted, inputs = self.dependencies(tree, scope)
        self.sources = collections.defaultdict(list)
        for n in ast.walk(scope):
            if isinstance(n, ast.Assign):
                for target in n.targets:
                    for x in ast.walk(target):
                        if isinstance(x, ast.Name):
                            self.sources[x.id].append(n.value)
        self.first = node.lineno
        self.test = {ast.unparse(n): n for n in expressions(node.test)}
        self.message = {ast.unparse(n): n for n in expressions(node.msg)} if node.msg else {}
        self.interpolated = {
            ast.unparse(n.value)
            for n in ast.walk(node.msg or node.test)
            if isinstance(n, ast.FormattedValue)
        }
        self.nodes = [*self.test.values(), *self.message.values()]
        # What the check passes to the learner's code is its input, even if it is a literal or a variable.
        given = [
            a
            for n in ast.walk(scope)
            if isinstance(n, ast.Call) and names_in(n.func) & tainted
            for a in (*n.args, *(k.value for k in n.keywords))
        ]
        given_names = {name for a in given for name in names_in(a)} | inputs
        given_texts = {ast.unparse(a) for a in given}
        self.derived = tainted - {"learner", *(a.arg for a in scope.args.args)}
        self.kind = {}
        for n in self.nodes:
            base = n
            while isinstance(base, (ast.Attribute, ast.Subscript)):
                base = base.value
            if ast.unparse(n) in given_texts or (
                isinstance(base, ast.Name) and base.id in given_names - tainted
            ):
                self.kind[ast.unparse(n)] = "input"
            else:
                self.kind[ast.unparse(n)] = "learner" if names_in(n) & tainted else "fixed"

    def parts(self, node: ast.AST, seen: tuple[str, ...] = ()) -> set[str]:
        """Texts of what the expression takes from the learner's code, also through the variables it uses."""
        found: set[str] = set()
        for n in ast.walk(node):
            if (isinstance(n, ast.Name) and n.id in self.derived) or (
                isinstance(n, (ast.Call, ast.Attribute)) and "learner" in names_in(n)
            ):
                found.add(ast.unparse(n))
            if isinstance(n, ast.Name) and n.id not in seen:
                for source in self.sources[n.id]:
                    found |= self.parts(source, (*seen, n.id))
        return found

    @staticmethod
    def dependencies(tree: ast.Module, scope: ast.FunctionDef) -> tuple[set[str], set[str]]:
        """(names that depend on the learner, input names).

        These depend on the learner: `learner`, the check functions that use it, the parameters and
        what is assigned from them. The variables of a loop over fixed data are input.
        """
        functions = [f for f in tree.body if isinstance(f, ast.FunctionDef)]
        tainted = {"learner", *(a.arg for a in scope.args.args)}
        while True:
            using = {f.name for f in functions if names_in(f) & tainted}
            if using <= tainted:
                break
            tainted |= using
        inputs: set[str] = set()
        changed = True
        while changed:
            changed = False
            for n in ast.walk(scope):
                if isinstance(n, ast.Assign):
                    source, targets = n.value, n.targets
                elif (
                    isinstance(n, (ast.AugAssign, ast.AnnAssign, ast.NamedExpr))
                    and n.value is not None
                ):
                    source, targets = n.value, [n.target]
                elif isinstance(n, (ast.For, ast.comprehension)):
                    source, targets = n.iter, [n.target]
                else:
                    continue
                dependent = bool(names_in(source) & tainted)
                for name in (x.id for t in targets for x in ast.walk(t) if isinstance(x, ast.Name)):
                    if dependent and name not in tainted:
                        tainted.add(name)
                        changed = True
                    elif not dependent and isinstance(n, (ast.For, ast.comprehension)):
                        inputs.add(name)
        return tainted, inputs - tainted


preload(
    *(read(eid, name) for eid in REAL for name in ("check.py", "solution.py")),
    *(code for _, code in MUTANTS),
)


def run_hidden_case(
    exercise_id: str,
    code: str,
    case: str,
    probe: tuple[int, int, list[ast.expr]] | None = None,
) -> tuple[str | None, int | None, collections.Counter[int], dict[str, list[str]]]:
    """Run a hidden case with `code` as the learner's code, in this process.

    Return (message or None, line of the assert that failed, passes through each line, values).
    With probe=(line, times, nodes) it evaluates the nodes on pass number `times` through that
    line, just before its assert, and returns {text of the expression: how a message shows it}.
    """
    check = folder(exercise_id) / "check.py"
    fn = next(fn for fn, shown in spec.load_cases(check) if fn.__name__ == case)
    arrivals: collections.Counter[int] = collections.Counter()
    values: dict[str, list[str]] = {}
    starts: dict[int, int] = {}

    def on_call(frame: types.FrameType, event: str, arg: Any) -> Any:
        if frame.f_code.co_filename != str(check):
            return None

        def on_line(frame: types.FrameType, event: str, arg: Any) -> Any:
            # An assert that spans several lines or uses `and` can return to its first line within
            # the same pass: only the instruction it starts with counts.
            if (
                event == "line"
                and starts.setdefault(frame.f_lineno, frame.f_lasti) == frame.f_lasti
            ):
                arrivals[frame.f_lineno] += 1
                if probe and frame.f_lineno == probe[0] and arrivals[frame.f_lineno] == probe[1]:
                    for node in probe[2]:
                        try:
                            value = eval(
                                compile(ast.Expression(node), str(check), "eval"),
                                frame.f_globals,
                                dict(frame.f_locals),
                            )
                        except Exception:
                            continue
                        if informative(value):
                            values[ast.unparse(node)] = forms(value)
            return on_line

        return on_line

    message: str | None = None
    lineno: int | None = None
    tb: types.TracebackType | None = None
    with (
        tempfile.TemporaryDirectory(prefix="qg-") as work,
        contextlib.chdir(work),
        contextlib.redirect_stdout(io.StringIO()),
    ):
        namespace: dict[str, Any] = {"__name__": "__main__"}
        exec(compile(code, "tu_codigo.py", "exec"), namespace)
        learner._bind(namespace)
        sys.settrace(on_call)
        try:
            fn()
        except AssertionError as exc:
            message, tb = str(exc), exc.__traceback__
        finally:
            sys.settrace(None)
    while tb is not None:
        if tb.tb_frame.f_code.co_filename == str(check):
            lineno = tb.tb_lineno
        tb = tb.tb_next
    return message, lineno, arrivals, values


def hidden_case_names(exercise_id: str) -> list[str]:
    return [
        fn.__name__
        for fn, shown in spec.load_cases(folder(exercise_id) / "check.py")
        if shown is None
    ]


@functools.cache
def hidden_failures(
    exercise_id: str, code: str
) -> list[tuple[str, str, Site, dict[str, list[str]], dict[str, list[str]]]]:
    """[(case, message, assert that failed, values with the wrong code, values with the reference)].

    The values are those of the expressions in the assert that failed. The reference evaluates
    them with the same input: the same pass through that line of the same case.
    """
    found = []
    tree = ast.parse(read(exercise_id, "check.py"))
    for case in hidden_case_names(exercise_id):
        message, lineno, arrivals, _ = run_hidden_case(exercise_id, code, case)
        if message is None:
            continue
        assert lineno, f"{case} did not fail with an assert: {message}"
        site = Site(tree, lineno)
        probe = (site.first, arrivals[site.first], site.nodes)
        wrong = run_hidden_case(exercise_id, code, case, probe)
        right = run_hidden_case(exercise_id, read(exercise_id, "solution.py"), case, probe)
        assert right[0] is None, f"the reference solution fails {case}: {right[0]}"
        assert wrong[0] is not None, f"{case} stopped failing when repeated"
        found.append((case, wrong[0], site, wrong[3], right[3]))
    return found


def pattern(text: str) -> str:
    """The whole text, not inside another number or word (0.5 is not in 0.50)."""
    return rf"(?<!\w){re.escape(text)}(?!\w|\.\d)"


def shown(message: str, candidates: Iterable[str]) -> bool:
    return any(re.search(pattern(text), message) for text in candidates)


def kinds(site: Site, got: Mapping[str, Any], want: Mapping[str, Any]) -> dict[str, str]:
    """site.kind, plus as the learner's everything that differs from the reference even if it is not
    computed with `learner` (a circuit the learner modified, a file left on disk)."""
    return {
        k: "learner" if kind == "fixed" and k in got and want.get(k) != got[k] else kind
        for k, kind in site.kind.items()
    }


def returned_roots(
    site: Site, kind: Mapping[str, str], got: Mapping[str, Any], want: Mapping[str, Any]
) -> list[str]:
    """What the assert observes of the learner's code that differs from the reference, without its parts."""
    differing = {
        k: n
        for k, n in site.test.items()
        if kind[k] == "learner" and k in got and want.get(k) != got[k]
    }
    inner = {ast.unparse(d) for n in differing.values() for d in ast.walk(n) if d is not n}
    return [k for k in differing if k not in inner]


@pytest.mark.parametrize(
    "exercise_id,code",
    [
        pytest.param(eid, code, id=f"{eid}#{k}", marks=pytest.mark.xdist_group(eid))
        for k, (eid, code) in enumerate(MUTANTS)
    ],
)
def test_hidden_messages_show_the_input_and_the_return_but_not_the_expected_value(
    exercise_id: str, code: str
) -> None:
    failures = hidden_failures(exercise_id, code)
    assert failures, "the wrong code fails no hidden case"
    for case, message, site, got, want in failures:
        assert names_its_input(exercise_id, message), f"{case} does not name its input: {message}"

        kind = kinds(site, got, want)

        # Everything the assert observes of the learner's code reaches the message: an expression the
        # message interpolates is computed from it, differs from the reference and shows in the text.
        roots = returned_roots(site, kind, got, want)
        for root in roots:
            holders = [
                k
                for k in site.interpolated
                if k in got
                and want.get(k) != got[k]
                and (k == root or site.parts(site.message[k]) & site.parts(site.test[root]))
            ]
            # A bare integer in the text may be another number; it counts only if it comes from an expression.
            written = [t for t in got[root] if not re.fullmatch(r"-?\d+", t)]
            assert shown(message, written) or any(shown(message, got[k]) for k in holders), (
                f"{case} does not show what the code returned ({root} = {got[root][0]}): {message}"
            )
        if not roots:
            changed = [k for k in got if kind[k] == "learner" and want.get(k) != got[k]]
            assert any(shown(message, got[k]) for k in changed), (
                f"{case} does not show what the code returned: {message}"
            )

        # No expected value: neither the reference's value where it differs, nor a literal or a value
        # the check computes apart, unless the learner returned it or it is the input.
        rest = message
        for text in sorted(
            {t for k in got if kind[k] != "fixed" for t in got[k]}, key=len, reverse=True
        ):
            rest = re.sub(pattern(text), "\0", rest)
        expected = {
            k: v
            for k, v in want.items()
            if kind[k] == "fixed" or (kind[k] == "learner" and v != got.get(k))
        }
        leaked = {k: t for k, v in expected.items() for t in v if shown(rest, [t])}
        assert not leaked, f"{case} shows the expected value {leaked}: {message}"


@pytest.mark.parametrize(
    "exercise_id", [pytest.param(eid, marks=pytest.mark.xdist_group(eid)) for eid in REAL]
)
def test_every_hidden_case_is_checked_against_a_wrong_answer(exercise_id: str) -> None:
    reached = {
        case
        for eid, code in MUTANTS
        if eid == exercise_id
        for case, *_ in hidden_failures(eid, code)
    }
    missing = [case for case in hidden_case_names(exercise_id) if case not in reached]
    assert hidden_case_names(exercise_id) and not missing, f"no wrong code fails {missing}"


@needs_qiskit
def test_run_mode_returns_output_without_tests() -> None:
    result = grade("qiskit/1.2-ghz", "print('hola')", mode="run")
    assert (
        result["stdout"] == "hola\n"
        and result["tests"] == []
        and result["error"] is None
        and result["passed"]
    )


@needs_qiskit
def test_missing_name_is_explained() -> None:
    result = grade("qiskit/1.2-ghz", "x = 1")
    assert not result["passed"]
    assert all("Falta definir `ghz`" in t["message"] for t in result["tests"])


@needs_qiskit
def test_syntax_error_names_the_line() -> None:
    result = grade("qiskit/1.2-ghz", "x = 1\ndef f(:\n")
    assert (
        result["error"].startswith("SyntaxError")
        and "línea 2" in result["error"]
        and result["tests"] == []
    )


@needs_qiskit
def test_runtime_error_names_the_learner_line() -> None:
    result = grade("qiskit/1.2-ghz", "x = 1\nprint(y)\n")
    assert result["error"] == "NameError: name 'y' is not defined (línea 2: print(y))"


@needs_qiskit
def test_failure_inside_a_case_is_reported_as_the_learner_code() -> None:
    result = grade("qiskit/1.2-ghz", "def ghz(n):\n    raise ValueError('no sé')\n")
    assert any("Tu código lanzó ValueError: no sé" in t["message"] for t in failed(result))
    assert all("Pasó al usar `ghz(" in t["message"] for t in failed(result)), [
        t["message"] for t in failed(result)
    ]


@needs_qiskit
def test_circuit_without_measurement_names_the_call_that_built_it() -> None:
    result = grade(
        "qiskit/1.2-ghz",
        "from qiskit import QuantumCircuit\ndef ghz(n):\n    return QuantumCircuit(n)\n",
    )
    messages = [t["message"] for t in failed(result) if not t["visible"]]
    assert any("no mide ningún qubit" in m and "Pasó al usar `ghz(" in m for m in messages), (
        messages
    )


@needs_qiskit
def test_learner_data_that_cannot_be_rebuilt_is_a_broken_channel() -> None:
    code = textwrap.dedent(
        """
        from qiskit.quantum_info import Statevector

        class Torcido(Statevector):
            def dims(self, qargs=None):
                return (3,)

        psi = Torcido([1, 0])
        prediccion = 0.5
        """
    )
    messages = [t["message"] for t in failed(grade("qiskit/2.13-probabilidad-00", code))]
    assert messages
    assert set(messages) == {"Tu código terminó o rompió el canal antes de dar un resultado."}


@needs_qiskit
def test_infinite_loop_is_stopped() -> None:
    result = grade("qiskit/1.2-ghz", "while True:\n    pass\n", timeout=2)
    assert result["error"] == "Tu código tardó más de 2 s y se detuvo." and not result["passed"]


@needs_qiskit
def test_oversized_code_is_refused() -> None:
    result = grade("qiskit/1.2-ghz", "x = 1\n" * 10_000)
    assert "supera" in result["error"] and not result["passed"]


@needs_qiskit
def test_blocked_module_cannot_be_imported() -> None:
    result = grade("qiskit/1.2-ghz", "import qiskit_aer", mode="run", block=("qiskit_aer",))
    assert result["error"].startswith("ModuleNotFoundError: import of qiskit_aer halted")


def test_folder_without_check_is_rejected(tmp_path: Path) -> None:
    with pytest.raises(ValueError):
        qgcheck.grade(tmp_path, "")


HINTED_CHECK = (
    "from qgcheck import hint, learner, visible\n\n\n"
    "@visible('x vale uno')\n@hint(2)\n"
    "def test_shown():\n    assert learner.x == 1, 'x debería valer 1'\n\n\n"
    "@hint(1)\n"
    "def test_hidden():\n    assert learner.x == 1, 'x debería valer 1'\n\n\n"
    "def test_plain():\n    assert learner.x == 1, 'x debería valer 1'\n"
)


def test_grade_reports_the_hint_each_case_names(tmp_path: Path) -> None:
    (tmp_path / "check.py").write_text(HINTED_CHECK, encoding="utf-8")
    result = qgcheck.grade(tmp_path, "x = 0\n")
    assert [(t["name"], t["hint"]) for t in result["tests"]] == [
        ("x vale uno", 2),
        ("caso oculto 1", 1),
        ("caso oculto 2", None),
    ]
