# Entradas y salidas: PUBs y broadcasting

`run` recibe una lista de tuplas. Cada tupla es un PUB, un bloque unificado de
primitiva: la unidad básica de trabajo. Esta lección es sobre qué va dentro de
cada tupla, cómo se combinan las formas de los arreglos y cómo se lee lo que
vuelve.

Necesitas la lección anterior: qué hacen `Estimator` y `Sampler`, y qué es un
`SparsePauliOp`.

## Qué lleva un PUB

- Un PUB de `Estimator` tiene hasta cuatro elementos: el circuito, que puede
  tener parámetros; un arreglo de observables; los valores de los parámetros, si
  hacen falta; y, opcionalmente, la precisión.

  ```text
  (circuito, observables, parámetros, precisión)
  ```

- Un PUB de `Sampler` tiene hasta tres: el circuito, que debe incluir
  mediciones; los valores de los parámetros; y, opcionalmente, el número de
  disparos.

  ```text
  (circuito, parámetros, disparos)
  ```

```text
estimator.run([pub1, pub2, ...])
```

Un detalle importante. Si dos observables que conmutan van en PUBs distintos con
el mismo circuito, no se miden juntos: cada PUB representa una base de medición
y necesita sus propias mediciones. Para que se estimen con la misma medición,
ponlos en el mismo PUB:

- `[(qc, "ZZ"), (qc, "ZI")]` son dos rondas de medición.
- `[(qc, ["ZZ", "ZI"])]` es una sola ronda que sirve para los dos.

## Broadcasting

Los observables y los valores de los parámetros se combinan con las mismas
reglas de broadcasting que NumPy. Las formas se comparan de derecha a izquierda.
Dos dimensiones son compatibles si son iguales o si una vale 1. Si un arreglo
tiene menos dimensiones, se completan con unos a la izquierda. El resultado
toma, en cada dimensión, el tamaño mayor:

| A        | B           | resultado                   |
| -------- | ----------- | --------------------------- |
| `(5,)`   | `()`        | `(5,)`                      |
| `(5,)`   | `(5,)`      | `(5,)`, elemento a elemento |
| `(1, 6)` | `(4, 1)`    | `(4, 6)`, producto exterior |
| `(3, 6)` | `(2, 3, 1)` | `(2, 3, 6)`                 |
| `(5,)`   | `(3,)`      | error: incompatibles        |

`Estimator` devuelve un valor esperado por cada elemento de la forma resultante.

Ojo con qué cuenta como un elemento. Un `SparsePauliOp` es un solo elemento,
tenga los términos que tenga: su forma es `()`. Una lista de tres tiene forma
`(3,)`: tres observables, tres valores esperados. Y una lista de listas de un
elemento tiene forma `(3, 1)`, la columna que se combina con los parámetros en
producto exterior:

```python
from qiskit.quantum_info import SparsePauliOp

a = SparsePauliOp.from_list([("XX", 1), ("XY", 1), ("IZ", 1)])  # forma ()
b = [SparsePauliOp("XX"), SparsePauliOp("XY"), SparsePauliOp("IZ")]  # forma (3,)
c = [[SparsePauliOp("XX")], [SparsePauliOp("XY")], [SparsePauliOp("IZ")]]  # forma (3, 1)
```

Y otra cosa: los valores de los parámetros llevan un último eje del tamaño del
número de parámetros del circuito. Con un solo parámetro, cinco valores se
escriben con forma `(5, 1)`, cuya forma de broadcasting es `(5,)`.

### Antes de ejecutar, apuesta

Un circuito de tres qubits con un parámetro `a`. Los observables van como una
columna de cuatro, forma `(4, 1)`. Los valores del parámetro son seis, en una
fila, forma `(1, 6)`. ¿Qué forma tiene `evs`?

1. `(4, 6)`
2. `(6, 4)`
3. `(24,)`
4. Error: son incompatibles

```python
import numpy as np
from qiskit import QuantumCircuit
from qiskit.circuit import Parameter
from qiskit.quantum_info import SparsePauliOp
from qiskit.primitives import StatevectorEstimator

circ = QuantumCircuit(3)
circ.ry(Parameter("a"), 0)
circ.cx(0, 1)
circ.cx(1, 2)
estimator = StatevectorEstimator()

obs_uno_a_uno = [SparsePauliOp(p) for p in ["III", "XXX", "YYY", "ZZZ", "XYZ"]]
r1 = estimator.run([(circ, obs_uno_a_uno, np.linspace(0, 1, 5)[:, None])]).result()
obs_columna = [[SparsePauliOp(p)] for p in ["III", "XXX", "YYY", "ZZZ"]]
r2 = estimator.run([(circ, obs_columna, np.linspace(0, 1, 6)[None, :, None])]).result()
print(r1[0].data.evs.shape, r2[0].data.evs.shape)
```

```text
(5,) (4, 6)
```

<details>
<summary>Resultado</summary>

Era la opción 1: `(4, 6)`. El primer `run` empareja cinco observables con cinco
valores, uno a uno: forma `(5,)`. El segundo combina cada uno de los cuatro
observables con cada uno de los seis valores: producto exterior, forma `(4, 6)`.
Todo en una llamada: así se hacen barridos enormes de forma eficiente.

</details>

**Piensa.** Los valores de los parámetros tienen forma `(10, 2)`, diez juegos de
dos parámetros, y los observables `(3, 1)`. ¿Qué forma tiene `evs`?

<details>
<summary>Respuesta</summary>

`(3, 10)`. La última dimensión de los parámetros recorre los parámetros del
circuito, así que su forma de broadcasting es `(10,)`. Y `(3, 1)` con `(10,)` da
`(3, 10)`.

</details>

## La estructura de la salida

Cuando un trabajo termina devuelve un `PrimitiveResult`: una lista con un
`PubResult` por cada PUB enviado. Cada `PubResult` tiene `data` y `metadata`:

```text
PrimitiveResult
├── PubResult[0]
│   ├── data     → evs, stds      (Estimator)
│   │            → meas, c, ...   (Sampler: un BitArray por registro)
│   └── metadata → shots, target_precision, ...
├── PubResult[1]
└── ...
```

Para `Estimator`, `data.evs` son los valores esperados y `data.stds` sus
desviaciones, con la forma del PUB. Para `Sampler`, `data` contiene un
`BitArray` por cada registro clásico del circuito, accesible por su nombre.
`measure_all` crea el registro `meas`; `QuantumCircuit(2, 2)` crea uno llamado
`c`. La `metadata` depende de la implementación: los disparos usados, por
ejemplo.

**Piensa.** Ejecutas un circuito hecho con `QuantumCircuit(2, 2)`, sin
`measure_all`. ¿Cómo lees los conteos?

<details>
<summary>Respuesta</summary>

`result[0].data.c.get_counts()`. El registro de dos bits clásicos se llama `c`;
`meas` solo existe si usaste `measure_all`.

</details>

## BitArray

`BitArray` guarda los disparos en orden, empaquetados como bytes: una fila por
disparo y una columna por byte. Aquí, un GHZ de diez qubits con dos registros:
`alpha`, con el qubit 0, y `beta`, con los otros nueve:

```python
from qiskit import QuantumRegister, ClassicalRegister
from qiskit.primitives import StatevectorSampler

circuit = QuantumCircuit(
    QuantumRegister(10),
    alpha := ClassicalRegister(1, "alpha"),
    beta := ClassicalRegister(9, "beta"),
)
circuit.h(0)
circuit.cx(range(0, 9), range(1, 10))
circuit.measure([0], alpha)
circuit.measure(range(1, 10), beta)
data = StatevectorSampler(seed=11).run([circuit]).result()[0].data
print(data.alpha.array.shape, data.beta.array.shape)
print(data.beta.get_counts())
```

```text
(1024, 1) (1024, 2)
{'000000000': 532, '111111111': 492}
```

`beta` ocupa dos bytes por disparo. `get_counts` y `get_bitstrings` convierten a
cadenas cuando hace falta.

Los arreglos son mucho más rápidos que los diccionarios, así que conviene
posprocesar directamente con `BitArray`. Se puede postseleccionar, recortar bits
o disparos, calcular valores esperados de operadores diagonales y unir
registros:

```python
mask = data.alpha.array == 1
print(data.beta[mask[:, 0]].get_counts())
print(data.beta.slice_bits([0, 1, 2]).get_counts())
print(data.beta.slice_shots([0, 1, 2, 3, 4]).num_shots)
print(data.beta.expectation_values([SparsePauliOp("Z" * 9)]))
from qiskit.primitives import BitArray

print(BitArray.concatenate_bits([data.alpha, data.beta]).num_bits)
```

```text
{'111111111': 492}
{'000': 532, '111': 492}
5
[0.0390625]
10
```

La primera línea postselecciona los disparos en que `alpha` valió 1: solo queda
`111111111`. Luego `slice_bits` recorta `beta` a tres bits, `slice_shots` se
queda con cinco disparos, `expectation_values` calcula $\langle Z^{\otimes
9}\rangle$ sobre las muestras y `concatenate_bits` junta los dos registros en un
`BitArray` de diez bits.

## Tu turno

Tres ejercicios: apostar las formas de los dos barridos de la lección, corregir
la forma de unos observables para que `evs` salga `(3, 10)` y calcular la
probabilidad de medir 1 posprocesando un `BitArray` sin diccionarios.

```sh
rising pull qiskit/3.4
cd 3.4-formas
rising watch
```

Los otros dos son `qiskit/3.5` y `qiskit/3.6`.

## Para pensar

- Explica con tus palabras por qué observables de forma `(3, 1)` y parámetros de
  forma `(10,)` dan `(3, 10)` y no `(10, 3)`.
- Quieres estimar `ZZ` y `ZI` del mismo circuito. ¿Los pondrías en el mismo PUB
  o en PUBs distintos? ¿Por qué?

## Resumen

- Un PUB de `Estimator` lleva circuito, observables, parámetros y precisión.
- Un PUB de `Sampler` lleva circuito, parámetros y disparos.
- Observables y parámetros se combinan con las reglas de broadcasting de NumPy.
- La salida es un `PrimitiveResult` con un `PubResult` por PUB; en `data`, `evs`
  y `stds`, o un `BitArray` por registro.

Para seguir por tu cuenta:

- Reproduce el ejemplo de la guía con observables de forma `(3, 1)` y diez
  juegos de dos parámetros, y dibuja cada fila de `evs`.
- Postselecciona un GHZ de cinco qubits quedándote con los disparos en que el
  qubit 0 midió 0, usando solo `BitArray`.
- Guía original:
  [primitive-input-output](https://quantum.cloud.ibm.com/docs/en/guides/primitive-input-output).
