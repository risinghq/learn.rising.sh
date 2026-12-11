# El orden de los bits

Con $n$ qubits se numeran del 0 al $n-1$. La pregunta es en qué orden se
escriben, en memoria y en pantalla. Cada programa elige una convención, y Qiskit
usa little endian: el qubit 0 es el bit menos significativo. Aquí verás cómo se
lee esa convención en diagramas, cadenas, enteros, vectores de estado y
matrices.

Necesitas saber construir y medir circuitos.

## Dónde está cada qubit

Un circuito guarda sus qubits en una lista, `qc.qubits`, y el índice en la lista
es la etiqueta del qubit. En los diagramas, el qubit 0 está arriba y el último,
abajo.

### Antes de medir, apuesta

Este circuito pone una X en el qubit 1, el de abajo, y mide los dos. ¿Qué cadena
devuelve `get_counts()`?

<details>
<summary>Resultado</summary>

`'10'`. El qubit 0 es el bit menos significativo y va a la derecha de la cadena.
Si apostaste `'01'`, leíste la cadena con el qubit 0 a la izquierda: es el error
más común.

</details>

```python
from qiskit import QuantumCircuit
from qiskit.primitives import StatevectorSampler

sampler = StatevectorSampler(seed=7)

qc = QuantumCircuit(2)
qc.x(1)
qc.measure_all()
print(sampler.run([qc], shots=1024).result()[0].data.meas.get_counts())
```

```text
{'10': 1024}
```

## De la cadena al número

Al leer los bits como un número, el bit $k$ vale $2^k$: el bit 0 es el menos
significativo. La X del qubit 1 da el número 2. Al escribir la cadena, el bit
$n-1$ va a la izquierda y el bit 0 a la derecha, como escribimos los números: la
cifra más significativa primero.

$$\underbrace{1}_{q_1}\ \underbrace{0}_{q_0}\ =\ 1\cdot2^1 + 0\cdot2^0 = 2$$

`get_counts` devuelve cadenas; `get_int_counts` devuelve los mismos resultados
como enteros:

```python
q3 = QuantumCircuit(3)
q3.x(2)
q3.measure_all()
res = sampler.run([q3], shots=1024).result()[0].data.meas
print(res.get_counts())
print(res.get_int_counts())
```

```text
{'100': 1024}
{4: 1024}
```

La X está en el qubit 2, así que el entero es $2^2 = 4$ y la cadena, `'100'`.
Pulsa los qubits y mira dónde cae cada uno:

```figure
04-orden-bits
```

## Del índice al estado

La misma regla sirve para crear estados desde una cadena.
`Statevector.from_label("0+")` pone el qubit 0 en $|+\rangle$ y el qubit 1 en
$|0\rangle$: la etiqueta de la derecha es la del qubit 0.

Y en el vector de estado, la amplitud en el índice $x$ corresponde al estado de
la base $x$ escrito en binario: el índice 1 es $|01\rangle$ y el índice 2,
$|10\rangle$.

```python
from qiskit.quantum_info import Statevector

sv = Statevector.from_label("0+")
print(sv.probabilities())
print(sv[1])
print(sv[2])
```

```text
[0.5 0.5 0.  0. ]
(0.7071067811865475+0j)
0j
```

Las probabilidades van mitad a $|00\rangle$ y mitad a $|01\rangle$: el qubit 0
está en superposición y el qubit 1 vale 0.

**Piensa.** Un vector de tres qubits tiene su única amplitud no nula en el
índice 6. ¿Qué qubits valen 1?

<details>
<summary>Respuesta</summary>

$q_2$ y $q_1$: $6 = 110_2$, así que $q_2 = 1$, $q_1 = 1$ y $q_0 = 0$.

</details>

## La matriz de una puerta controlada

Las puertas controladas siguen el orden control, objetivo: `cx(0, 1)` pone el
control en el qubit 0 y el objetivo en el 1. Con la convención de Qiskit, esta
CX intercambia $|01\rangle$ con $|11\rangle$: cuando el qubit 0, el de la
derecha, vale 1, invierte el de la izquierda.

$$ \mathrm{CX}_{0\to1} = \begin{pmatrix}
1&0&0&0\\
0&0&0&1\\
0&0&1&0\\
0&1&0&0
\end{pmatrix}$$

Las filas y columnas van en el orden
$|00\rangle, |01\rangle, |10\rangle, |11\rangle$. No es la matriz que
aparece en muchos libros, donde el control suele ser el qubit de la
izquierda. Qiskit te da la suya directamente:

```python
from qiskit.circuit.library import CXGate
from qiskit.quantum_info import Operator

print(Operator(CXGate()).data.real)
```

```text
[[1. 0. 0. 0.]
 [0. 0. 0. 1.]
 [0. 0. 1. 0.]
 [0. 1. 0. 0.]]
```

## Invertir la vista

`qc.draw(reverse_bits=True)` dibuja el qubit 0 abajo. Solo cambia el
dibujo. En cambio, `qc.reverse_bits()` devuelve un circuito nuevo con las
etiquetas invertidas: ahí la X sí pasa a actuar sobre el qubit 1.

```python
qc = QuantumCircuit(2)
qc.x(0)
print(qc.draw(reverse_bits=True))
print(qc.reverse_bits().draw())
```

```text

q_1: ─────
     ┌───┐
q_0: ┤ X ├
     └───┘

q_0: ─────
     ┌───┐
q_1: ┤ X ├
     └───┘
```

Una nota sobre las primitivas de IBM: los resultados en bits de `Sampler` y
`Estimator` vienen en orden big endian por defecto, mientras que `Executor`
usa little endian.

## Tu turno

Cuatro ejercicios: predecir la cadena de un circuito, preparar
$|q_2q_1q_0\rangle = |011\rangle$, escribir `preparar(k, n)` para cualquier
índice de la base y corregir una versión que invierte los bits.

```sh
rising pull qiskit/1.13
cd 1.13-cadena-de-bits
rising watch
```

Los otros tres son `qiskit/1.14`, `qiskit/1.15` y `qiskit/1.16`.

## Para pensar

- En el diagrama el qubit 0 está arriba, pero en la cadena va a la derecha.
  ¿Cómo se lo explicarías a alguien para que no se confunda al leer los
  conteos?
- En tu proyecto Ising mides cada espín. En la cadena `'0010'`, ¿qué
  carácter corresponde al espín 0 y cómo lo sacarías en código?

## Resumen

- Diagramas: el qubit 0 arriba.
- Enteros: el bit $k$ vale $2^k$ (el bit 0 es el menos significativo).
- Cadenas: el bit 0 a la derecha.
- Vector de estado: el índice $x$ es $|x\rangle$.
- `draw(reverse_bits=True)` solo cambia el dibujo.

Para seguir por tu cuenta:

- Calcula a mano `Operator(CXGate())` y compáralo con la salida de Qiskit;
  haz lo mismo con `qc.cx(1, 0)`.
- Prepara $|q_2q_1q_0\rangle = |110\rangle$ con puertas X y verifícalo con
  `Statevector(qc).probabilities_dict()`.
- La
  [guía original de IBM](https://quantum.cloud.ibm.com/docs/en/guides/bit-ordering).
$$
