# Observables y síntesis

Un observable es una propiedad física que se puede medir: la energía de un
sistema, su magnetización, las correlaciones entre espines. Aquí aprendes a
escribirlos para un computador cuántico y a medirlos.

Necesitas la lección anterior, donde viste `SparsePauliOp` y `from_sparse_list`.

## Cadenas de Pauli

Para medir un observable de $n$ qubits hay que escribirlo como suma de productos
tensoriales de las cuatro matrices de Pauli: identidad, $X$, $Y$ y $Z$. Como un
observable es hermítico, los coeficientes son reales.

Un ejemplo clásico: espines en una línea, con interacción $ZZ$ entre vecinos y
un campo transversal en $X$. Es el modelo de Ising de tu proyecto:

```python
from qiskit.quantum_info import SparsePauliOp

n = 4
interactions = [("ZZ", [i, i + 1], 1) for i in range(n - 1)]
field = [("X", [i], -1) for i in range(n)]
hamiltonian = SparsePauliOp.from_sparse_list(interactions + field, num_qubits=n)
```

### Antes de imprimirlo, apuesta

¿Cuántos términos tendrá `hamiltonian`?

<details>
<summary>Resultado</summary>

Siete: tres pares de vecinos más cuatro campos. Si dijiste ocho, contaste cuatro
pares, pero en una línea abierta hay un enlace menos que espines.

</details>

```python
print(hamiltonian)
```

```text
SparsePauliOp(['IIZZ', 'IZZI', 'ZZII', 'IIIX', 'IIXI', 'IXII', 'XIII'],
              coeffs=[ 1.+0.j,  1.+0.j,  1.+0.j, -1.+0.j, -1.+0.j, -1.+0.j, -1.+0.j])
```

Las interacciones son tripletas `ZZ` sobre los qubits $i$ e $i+1$ con
coeficiente 1, y el campo es `X` sobre cada qubit con coeficiente $-1$.

## La magnetización media

Si en vez de la energía quieres la magnetización media, el observable es la suma
de las $Z$ dividida entre $n$. Es una suma de términos de un solo qubit: una
tripleta por espín con la letra de Pauli, el espín donde actúa y el coeficiente
$1/n$:

```python
m = 3
eje = "Y"
media_y = SparsePauliOp.from_sparse_list([(eje, [i], 1 / m) for i in range(m)], num_qubits=m)
print(media_y)
```

```text
SparsePauliOp(['IIY', 'IYI', 'YII'],
              coeffs=[0.33333333+0.j, 0.33333333+0.j, 0.33333333+0.j])
```

Con tres espines cada término pesa un tercio. La letra es el eje: cambiarla por
`"X"` o `"Z"` promedia las $X$ o las $Z$ sin tocar nada más.

## De matriz a cadenas de Pauli

Si tu observable viene como matriz, siempre se puede descomponer: las cadenas de
Pauli forman una base de las matrices hermíticas. Cada coeficiente es la traza
de $O \cdot P$ dividida entre $2^n$: la traza actúa como producto interno.
`from_operator` hace ese cálculo:

```python
import numpy as np

matrix = np.array([[-1, 0, 0.5, -1], [0, 1, 1, 0.5], [0.5, 1, -1, 0], [-1, 0.5, 0, 1]])
observable = SparsePauliOp.from_operator(matrix)
print(observable)
```

```text
SparsePauliOp(['IZ', 'XI', 'YY'],
              coeffs=[-1. +0.j,  0.5+0.j,  1. -0.j])
```

Esta matriz de $4 \times 4$ resulta ser $-Z$ en el qubit 0, más $\tfrac12 X$ en
el qubit 1, más $YY$.

**Calcula.** ¿Cómo se escribe el proyector sobre $|0\rangle$ en la base de
Pauli? Su matriz tiene un 1 en la esquina superior izquierda y ceros en el
resto.

<details>
<summary>Respuesta</summary>

$\tfrac12(I + Z)$. Los coeficientes de $X$ e $Y$ son cero, y los de $I$ y $Z$
valen $\tfrac12 \mathrm{Tr}(O I) = \tfrac12$ y $\tfrac12 \mathrm{Tr}(O Z) =
\tfrac12$.

</details>

## Medir en otra base

Medir proyecta sobre la base computacional, así que directamente solo se pueden
medir observables diagonales en ella: los que tienen solo $I$ y $Z$. Para medir
$X$ primero cambias de base con una Hadamard, porque $HXH = Z$. Para medir $Y$,
aplicas `sdg` y luego `h`.

En este circuito el qubit 0 se mide en la base $X$, el 1 en la $Y$ y el 2 en la
$Z$, que no necesita nada:

```python
from qiskit import QuantumCircuit

medir = QuantumCircuit(3)
medir.ry(0.8, 0)
medir.cx(0, 1)
medir.cx(1, 2)
medir.barrier()
medir.h(0)
medir.sdg(1)
medir.h(1)
medir.barrier()
medir.measure_all()
print(medir.draw())
```

```text
        ┌─────────┐           ░  ┌───┐       ░  ░ ┌─┐
   q_0: ┤ Ry(0.8) ├──■────────░──┤ H ├───────░──░─┤M├──────
        └─────────┘┌─┴─┐      ░ ┌┴───┴┐┌───┐ ░  ░ └╥┘┌─┐
   q_1: ───────────┤ X ├──■───░─┤ Sdg ├┤ H ├─░──░──╫─┤M├───
                   └───┘┌─┴─┐ ░ └─────┘└───┘ ░  ░  ║ └╥┘┌─┐
   q_2: ────────────────┤ X ├─░──────────────░──░──╫──╫─┤M├
                        └───┘ ░              ░  ░  ║  ║ └╥┘
meas: 3/═══════════════════════════════════════════╩══╩══╩═
                                                   0  1  2
```

Comprobemos el cambio de base de $Y$: $|{+i}\rangle$ es el autoestado de $Y$ con
valor $+1$, así que medido en $Y$ debe dar siempre el bit `0`:

```python
from qiskit.primitives import StatevectorSampler

mas_i = QuantumCircuit(1)
mas_i.h(0)
mas_i.s(0)

en_y = mas_i.copy()
en_y.sdg(0)
en_y.h(0)
en_y.measure_all()
print(StatevectorSampler(seed=7).run([en_y], shots=512).result()[0].data.meas.get_counts())
```

```text
{'0': 512}
```

Si usas Estimator, estos cambios de base se hacen solos.

## Sintetizar una matriz

El problema inverso: tienes una matriz unitaria y quieres un circuito que la
implemente. Eso se llama síntesis. Para algunas clases de unitarias es
eficiente, como las de Clifford o los productos tensoriales, pero en general el
costo crece exponencialmente con los qubits.

Si no conoces una descomposición mejor, `unitary` la añade como una puerta, y
Qiskit la sintetiza al transpilar. El aviso: los circuitos que salen suelen ser
profundos, poco adecuados para hardware ruidoso.

La síntesis también sirve para optimizar. Este circuito usa tres puertas de dos
qubits: dos CX y una CZ.

### Antes de re-sintetizar, apuesta

Si calculamos su matriz y la volvemos a sintetizar, ¿cuántas puertas de dos
qubits quedarán?

<details>
<summary>Resultado</summary>

Una sola CX, rodeada de rotaciones de un qubit. Una matriz de dos qubits nunca
necesita más de tres puertas de dos qubits, y aquí bastó una.

</details>

```python
from qiskit.quantum_info import Operator

circuit = QuantumCircuit(2)
circuit.h(0)
circuit.cx(0, 1)
circuit.sx(1)
circuit.cz(0, 1)
circuit.x(1)
circuit.x(0)
circuit.cx(0, 1)
circuit.h(0)

U = Operator(circuit)
better = QuantumCircuit(2)
better.unitary(U, range(2))
print(circuit.count_ops(), better.decompose().count_ops())
```

```text
OrderedDict({'h': 2, 'cx': 2, 'x': 2, 'sx': 1, 'cz': 1}) OrderedDict({'u': 4, 'cx': 1})
```

La función `transpile` hace esta re-síntesis sola con niveles de optimización
suficientemente altos.

## Tu turno

Tres ejercicios sobre observables: predecir cuántos términos tiene un
hamiltoniano de Ising, añadir el cambio de base que permite medir $Y$ con un
Sampler y escribir la función que construye el observable de magnetización de
una cadena en el eje que le pidas.

```sh
rising pull qiskit/2.7
cd 2.7-terminos-ising
rising watch
```

Los otros dos son `qiskit/2.8` y `qiskit/2.9`.

## Para pensar

- El hamiltoniano de una cadena cerrada une el último espín con el primero.
  ¿Cuántos términos tendría con $n$ espines?
- Medir en $Y$ usa `sdg` y `h`, en ese orden. ¿Qué pasaría si las escribieras al
  revés?

## Resumen

- Todo observable es una suma de cadenas de Pauli; `from_sparse_list` las arma
  con tripletas.
- `from_operator` descompone cualquier matriz hermítica.
- Para medir $X$ o $Y$ hay que cambiar de base, salvo con Estimator.
- La síntesis convierte matrices en puertas, y a veces acorta circuitos.

Para seguir por tu cuenta:

- Construye el Ising de 12 qubits de la guía original y calcula su valor
  esperado en $|0\rangle^{\otimes 12}$ con
  `Statevector(...).expectation_value(H)`.
- Toma un circuito aleatorio de 2 qubits con `random_circuit(2, 10)` y
  re-sintetízalo. ¿Cuántas CX quedan como máximo? La respuesta general es 3.
- Las guías originales de IBM:
  [specify-observables-pauli](https://quantum.cloud.ibm.com/docs/en/guides/specify-observables-pauli)
  y
  [synthesize-unitary-operators](https://quantum.cloud.ibm.com/docs/en/guides/synthesize-unitary-operators).
