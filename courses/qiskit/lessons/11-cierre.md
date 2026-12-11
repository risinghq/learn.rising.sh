# Cierre de la unidad: operadores y observables

Repasas lo que viste en estas lecciones y escribes la última función del
proyecto: la curva de magnetización de la cadena de espines.

Necesitas el hito 2 de la lección anterior: el hamiltoniano, el paso de Trotter
y la magnetización.

## Repaso

Tres preguntas rápidas de lo que viste en la unidad.

**Piensa.** Ejecutas este circuito con un Sampler. ¿Qué cadena de bits sale?

```python
from qiskit import QuantumCircuit

qc = QuantumCircuit(3)
qc.x(2)
qc.measure_all()
```

<details>
<summary>Respuesta</summary>

`100`. La X actúa sobre el qubit 2, el bit más significativo: las cadenas se
escriben con el qubit 0 a la derecha.

</details>

**Calcula.** ¿Cuántos parámetros tiene `n_local(4, "ry", "cz", reps=2)`?

<details>
<summary>Respuesta</summary>

Son 12: con `reps=2` hay tres capas de rotaciones, una más que las repeticiones,
y cada una lleva un ángulo por cada uno de los 4 qubits: $3 \cdot 4 = 12$.

</details>

**Calcula.** La magnetización de 4 espines es el promedio de sus $Z$. Si cada
término lleva el mismo coeficiente, ¿cuánto vale?

<details>
<summary>Respuesta</summary>

$1/4 = 0{,}25$. Un promedio de cuatro términos lleva $1/4$ en cada uno. Con ese
coeficiente, todos los espines en $|0\rangle$ dan $\langle M_Z \rangle = 1$.

</details>

## Guardar un circuito con QPY

QPY es el formato binario de Qiskit para guardar circuitos. `qpy.dump` escribe
en cualquier objeto con forma de archivo, incluido un `BytesIO` en memoria, y
`qpy.load` devuelve la lista de circuitos guardados:

```python
import io

from qiskit import qpy
from qiskit.circuit.library import n_local

circuito = n_local(4, "ry", "cz", reps=2)
archivo = io.BytesIO()
qpy.dump(circuito, archivo)
archivo.seek(0)
print(qpy.load(archivo)[0] == circuito)
```

```text
True
```

**Piensa.** ¿Qué devuelve `qpy.load`?

<details>
<summary>Respuesta</summary>

Una lista de circuitos. Por eso el código toma el elemento `[0]` antes de
comparar.

</details>

## La curva de la cadena

Te falta una última función del proyecto Ising: `curva_trotter`. Ya tienes el
circuito de Trotter y la magnetización de las lecciones anteriores. La curva es
la magnetización en cada instante, desde el paso 0 hasta el último: una lista de
$K + 1$ números, donde el punto $k$ es $\langle M_Z \rangle$ en el tiempo $k
\cdot dt$.

Para cada punto construyes el estado de $k$ pasos y calculas el valor esperado:

```python
from qiskit.quantum_info import SparsePauliOp, Statevector


def paso(n, J, h, dt):
    qc = QuantumCircuit(n)
    for i in range(n - 1):
        qc.rzz(2 * J * dt, i, i + 1)
    for i in range(n):
        qc.rx(2 * h * dt, i)
    return qc


def trotter(n, J, h, dt, pasos):
    qc = QuantumCircuit(n)
    for _ in range(pasos):
        qc.compose(paso(n, J, h, dt), inplace=True)
    return qc


def magnetizacion(n):
    terminos = [("Z", [i], 1 / n) for i in range(n)]
    return SparsePauliOp.from_sparse_list(terminos, num_qubits=n)


estado = Statevector(trotter(2, 1.0, 0.5, 0.1, 3))
print(estado.expectation_value(magnetizacion(2)).real)
```

```text
0.9565146771244303
```

`Statevector` acepta el circuito directamente y `expectation_value` devuelve un
número complejo: la parte real es el valor que buscas. Tu función junta estos
puntos para $k = 0, \dots, K$ y se compara con la evolución exacta de la cadena:
si tu curva la sigue, el circuito hace lo que debe.

## Tu turno

Un ejercicio: escribe `curva_trotter`, la lista de valores esperados de la
magnetización en los tiempos $k \cdot dt$.

```sh
rising pull qiskit/2.19
cd 2.19-curva-trotter
rising watch
```

## Para pensar

- El punto $k = 0$ también cuenta en la curva. ¿Qué debe valer siempre, y por
  qué?
- Con $h = 0$ la magnetización se queda en 1. ¿Qué le dice eso al circuito de
  Trotter?

## Resumen

- El qubit 0 es el bit de la derecha de cada cadena.
- Los circuitos N-local tienen una capa de rotaciones más que repeticiones.
- Un observable promedio lleva $1/n$ en cada término.
- `qpy.dump` y `qpy.load` guardan un circuito, también en memoria.

Para seguir por tu cuenta:

- Dibuja la curva de `curva_trotter` junto a la exacta para $n = 6$ y $dt =
  0{,}3$. ¿A partir de qué paso se separan?
