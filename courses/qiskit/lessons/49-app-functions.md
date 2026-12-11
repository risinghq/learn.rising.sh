# Funciones de aplicación

Las funciones de aplicación reciben datos del dominio y devuelven soluciones del
dominio: moléculas entran, energías salen. Hay ocho en el catálogo y la mitad se
dedica a optimización. Vas a ver qué recibe cada una y a hacer a mano, en tu
máquina, la traducción QUBO → Ising que esconden.

Necesitas recordar `SparsePauliOp` y el papel de un Hamiltoniano de Ising.

## Ocho funciones de aplicación

| Función                       | Proveedor            | Dominio                        |
| ----------------------------- | -------------------- | ------------------------------ |
| Iskay Quantum Optimizer       | Kipu Quantum         | optimización QUBO / HUBO       |
| Optimization Solver           | Q-CTRL               | optimización binaria           |
| Parity Twine Optimizer        | ParityQC             | optimización con menos puertas |
| Constrained Quantum Optimizer | Aqarios              | optimización con restricciones |
| Quantum Portfolio Optimizer   | Global Data Quantum  | finanzas                       |
| HI-VQE Chemistry              | Qunova               | química                        |
| QUICK-PDE                     | ColibriTD            | ecuaciones diferenciales       |
| Singularity                   | Multiverse Computing | clasificación                  |

## Optimización

Cuatro optimizadores:

- **Iskay**, de Kipu, usa el algoritmo bf-DCQO, no variacional: términos
  contradiabáticos que comprimen el circuito, un campo de sesgo que se actualiza
  en cada iteración y una búsqueda local clásica al final. Admite problemas
  cuadráticos y de orden superior, HUBO.
- **Optimization Solver**, de Q-CTRL, acepta una función objetivo polinómica, un
  grafo de `networkx` o un `SparsePauliOp`, y automatiza todo, con supresión de
  errores incluida; por ejemplo, máximo corte en un grafo de 156 nodos.
- **Parity Twine** usa la arquitectura de paridad para implementar interacciones
  no locales sin puertas SWAP, reduciendo la profundidad de QAOA.
- **Constrained Quantum Optimizer**, de Aqarios, resuelve problemas con
  restricciones dados como archivos LP o MPS: impone las restricciones one-hot
  con mezcladores XY, en lugar de penalizaciones. Solo variables discretas.

```python no-run
iskay = catalog.load("kipu-quantum/iskay-quantum-optimizer")
solver = catalog.load("q-ctrl/optimization-solver")
job = solver.run(problem=problem_as_str, problem_type="maxcut", backend_name="ibm_fez")

twine = catalog.load("parityqc/parity-twine-optimizer")
job = twine.run(
    problem={"()": 3, "(0,)": 1, "(0, 1)": 2, "(1, 2)": -1},
    variable_type="binary",
    backend_name="ibm_fez",
)

aqarios = catalog.load("aqarios/constrained-quantum-optimizer")
job = aqarios.run(problem=lp_str, backend_name="ibm_fez", options=options)
```

## Finanzas

El Quantum Portfolio Optimizer resuelve la optimización dinámica de carteras:
redistribuir periódicamente una inversión entre varios activos para maximizar el
rendimiento y minimizar el riesgo. Formula el problema como QUBO, lo convierte
en un Hamiltoniano de Ising y lo resuelve con VQE:

precios de activos → QUBO → Ising → VQE → cartera óptima.

### Antes de contar qubits, apuesta

Cada decisión de inversión se codifica con varios qubits. En el ejemplo de la
guía hay 7 activos, 4 pasos de tiempo y 4 qubits de resolución por cada
decisión. ¿Cuántos qubits necesita el problema entero?

<details>
<summary>Resultado</summary>

$$7\ \text{activos}\times 4\ \text{pasos}\times 4\ \text{qubits}=112\ \text{qubits}$$

Se multiplican, no se suman: cada activo en cada paso de tiempo es una decisión
que cuesta 4 qubits.

</details>

## Química y ecuaciones diferenciales

HI-VQE, de Qunova, estima el estado fundamental de moléculas: el circuito
cuántico encuentra las configuraciones electrónicas más relevantes y el
Hamiltoniano se diagonaliza clásicamente en ese subespacio, que se refina en
cada iteración. Recibe la geometría de la molécula.

QUICK-PDE, de ColibriTD, resuelve ecuaciones en derivadas parciales con un
algoritmo variacional: codifica la solución como combinación de polinomios de
Chebyshev, $2^n$ coeficientes para $n$ qubits. Incluye casos de dinámica de
fluidos, como la ecuación de Burgers $\frac{\partial u}{\partial
t}+u\frac{\partial u}{\partial x}=0$, y de dinámica de materiales.

```python no-run
hivqe = catalog.load("qunova/hivqe-chemistry")
job = hivqe.run(geometry=geometry, backend_name="ibm_marrakesh", max_states=2000)

quick = catalog.load("colibritd/quick-pde")
job = quick.run(use_case="CFD_BURGER", physical_parameters={"a": 1.0, "b": 0.0})
```

## Aprendizaje automático

Singularity, de Multiverse Computing, es un clasificador híbrido de conjunto:
entrena clásicamente muchos clasificadores, como árboles de decisión o vecinos
cercanos, y usa optimización cuántica para elegir la combinación más diversa y
que mejor generaliza. El número de qubits solo limita el tamaño del conjunto de
clasificadores, no el del conjunto de datos, que puede tener millones de
ejemplos. Se usa con acciones:

```python no-run
singularity = catalog.load("multiverse/singularity")
singularity.run(
    action="create",
    name="my_classifier",
    num_learners=10,
    learners_types=["DecisionTreeClassifier", "KNeighborsClassifier"],
    learners_proportions=[0.5, 0.5],
)
singularity.run(action="fit", name="my_classifier", X="X_train.npy", y="y_train.npy")
singularity.run(action="predict", name="my_classifier", X="X_test.npy")
```

## Un QUBO a mano

Lo que los optimizadores esconden se puede escribir en pocas líneas. Un QUBO es
un diccionario de términos: la clave nombra las variables que se multiplican y
el valor es el coeficiente. En el formato de Parity Twine las claves son texto:
`"()"` para el término constante, `"(i,)"` para $x_i$ y `"(i, j)"` para $x_i
x_j$.

Para máximo corte, cada arista $(i, j)$ suma $2 x_i x_j - x_i - x_j$: vale $-1$
si los extremos están en lados distintos y $0$ si están en el mismo. Minimizar
la energía maximiza las aristas cortadas. En un cuadrado de cuatro nodos:

```python
import ast
import itertools
import math

import numpy as np
from qiskit.quantum_info import SparsePauliOp

aristas = [(0, 1), (1, 2), (2, 3), (0, 3)]
n = 4
qubo = {"()": 0.0}
for i, j in aristas:
    qubo[f"({i},)"] = qubo.get(f"({i},)", 0.0) - 1
    qubo[f"({j},)"] = qubo.get(f"({j},)", 0.0) - 1
    qubo[f"({i}, {j})"] = 2.0
print(qubo)


def energia(qubo, x):
    return sum(c * math.prod(x[i] for i in ast.literal_eval(k)) for k, c in qubo.items())


mejor = min(itertools.product([0, 1], repeat=n), key=lambda x: energia(qubo, x))
print("mejor corte:", mejor, "| energía", energia(qubo, mejor))
```

```text
{'()': 0.0, '(0,)': -2.0, '(1,)': -2.0, '(0, 1)': 2.0, '(2,)': -2.0, '(1, 2)': 2.0, '(3,)': -2.0, '(2, 3)': 2.0, '(0, 3)': 2.0}
mejor corte: (0, 1, 0, 1) | energía -4.0
```

De QUBO a Ising se sustituye cada variable binaria por $x_i = (1 - Z_i)/2$: un
término lineal se reparte entre la constante y un $Z_i$, y un término cuadrático
entre la constante, dos $Z$ y un $ZZ$. El Hamiltoniano resultante tiene como
autovalores exactamente las energías del QUBO.

```python
def qubo_a_ising(qubo, n):
    constante = 0.0
    pesos = {}
    for clave, c in qubo.items():
        qs = ast.literal_eval(clave)
        if len(qs) == 0:
            constante += c
        elif len(qs) == 1:
            (i,) = qs
            constante += c / 2
            pesos[(i,)] = pesos.get((i,), 0) - c / 2
        else:
            i, j = qs
            constante += c / 4
            pesos[(i,)] = pesos.get((i,), 0) - c / 4
            pesos[(j,)] = pesos.get((j,), 0) - c / 4
            pesos[(i, j)] = pesos.get((i, j), 0) + c / 4
    ops = [("Z" * len(q), list(q), float(w)) for q, w in pesos.items()]
    return SparsePauliOp.from_sparse_list(ops, num_qubits=n), constante


H, constante = qubo_a_ising(qubo, n)
print(H.simplify())
print("constante:", constante)

diag = H.to_matrix().diagonal().real
x = (1, 0, 1, 0)
idx = sum(bit << i for i, bit in enumerate(x))
print("energía Ising de (1,0,1,0):", constante + diag[idx])
```

```text
SparsePauliOp(['IIZZ', 'IZZI', 'ZZII', 'ZIIZ'],
              coeffs=[0.5+0.j, 0.5+0.j, 0.5+0.j, 0.5+0.j])
constante: -2.0
energía Ising de (1,0,1,0): -4.0
```

El estado $(1,0,1,0)$, el mismo corte, tiene energía $-4$ en el Hamiltoniano:
los autovalores coinciden con las energías del QUBO.

**Piensa.** Debes asignar turnos: cada trabajador cubre exactamente un turno,
una restricción one-hot, y el problema está en un archivo LP. ¿Qué función
encaja mejor?

<details>
<summary>Respuesta</summary>

El Constrained Quantum Optimizer de Aqarios: recibe archivos LP e impone las
restricciones one-hot de forma nativa con mezcladores XY. Singularity clasifica;
QUICK-PDE resuelve ecuaciones diferenciales.

</details>

## Tu turno

Tres transformaciones que usan las funciones de aplicación: escribir el QUBO de
un máximo corte y encontrar el mejor corte, corregir la penalización de una
cartera que debe elegir exactamente dos activos y escribir `qubo_a_ising`.

```sh
rising pull qiskit/7.13
cd 7.13-maximo-corte
rising watch
```

Los otros dos son `qiskit/7.14` y `qiskit/7.15`.

## Tu proyecto: hito IX

El hito nueve migra el proyecto de la cadena de espines a las primitivas del
lado del cliente: `Estimator` para la magnetización y `Sampler` para los
conteos, importados desde `qiskit_ibm_runtime.executor_estimator` y
`qiskit_ibm_runtime.executor_sampler`. Además empaquetas el experimento como un
módulo `ising.py` importable, para que el informe final lo reutilice.

Los ejercicios `qiskit/7.16`, `qiskit/7.17` y `qiskit/7.18` escriben la curva
ideal de referencia, la medición con el `Estimator` del lado del cliente en
`FakeManilaV2` y el cálculo de la magnetización desde los conteos del `Sampler`.
La práctica recalcula lo de los hitos anteriores, así que no depende de ellos.

## Para pensar

- En la misión de la cartera, una penalización muy pequeña dio una solución que
  rompía la restricción. ¿Por qué la penalización no puede ser un número
  cualquiera?
- Una función de aplicación te evita escribir el circuito. ¿Qué pierdes y qué
  ganas al usarla en lugar de armar tu propio flujo con primitivas?

## Resumen

- Optimización: Iskay (Kipu), Optimization Solver (Q-CTRL), Parity Twine,
  Constrained Optimizer (Aqarios).
- Finanzas: Quantum Portfolio Optimizer (Global Data Quantum), con QUBO → Ising
  → VQE.
- Química y física: HI-VQE (Qunova), QUICK-PDE (ColibriTD).
- Aprendizaje automático: Singularity (Multiverse Computing), con acciones
  `create`, `fit`, `predict`, `list`.
- Un QUBO es un diccionario de términos; con $x_i = (1 - Z_i)/2$ se convierte en
  un Hamiltoniano de Ising.

Para seguir por tu cuenta:

- Formula como diccionario QUBO un problema de máximo corte de 4 nodos, en el
  formato de Parity Twine.
- Lee la sección de benchmarks de Iskay y compara su número de puertas con QAOA
  estándar.
- Guías originales:
  [kipu-optimization](https://quantum.cloud.ibm.com/docs/en/guides/kipu-optimization),
  [multiverse-computing-singularity](https://quantum.cloud.ibm.com/docs/en/guides/multiverse-computing-singularity),
  [q-ctrl-optimization-solver](https://quantum.cloud.ibm.com/docs/en/guides/q-ctrl-optimization-solver),
  [global-data-quantum-optimizer](https://quantum.cloud.ibm.com/docs/en/guides/global-data-quantum-optimizer),
  [colibritd-pde](https://quantum.cloud.ibm.com/docs/en/guides/colibritd-pde),
  [qunova-chemistry](https://quantum.cloud.ibm.com/docs/en/guides/qunova-chemistry),
  [aqarios-constrained-quantum-optimizer](https://quantum.cloud.ibm.com/docs/en/guides/aqarios-constrained-quantum-optimizer)
  y
  [parity-twine-optimizer](https://quantum.cloud.ibm.com/docs/en/guides/parity-twine-optimizer).
