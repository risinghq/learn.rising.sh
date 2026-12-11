# Medir qubits

Para sacar información de un qubit hay que medirlo y guardar el resultado en un
bit clásico. Aquí verás las cuatro formas de hacerlo y qué espera cada
primitiva.

Necesitas saber construir circuitos: puertas, `append` y `compose`.

## Qué devuelve una medición

En Qiskit se mide en la base computacional, la de la matriz de Pauli $Z$. El
resultado es `0` con probabilidad $|\langle q|0\rangle|^2$ o `1` con
probabilidad $|\langle q|1\rangle|^2$. Los autovalores de $Z$ son $+1$ y $-1$:
el bit `0` corresponde a $+1$ y el bit `1` a $-1$.

## Medir con `measure`

El método `measure` recibe los qubits y los bits donde guarda cada resultado.
Con `range` en ambos, cada qubit va a su bit:

```python
from qiskit import QuantumCircuit
from qiskit.circuit import Measure

qc = QuantumCircuit(5, 5)
qc.x([0, 1, 4])
qc.measure(range(5), range(5))
print(qc.draw())
```

```text
     ┌───┐      ┌─┐
q_0: ┤ X ├──────┤M├──────
     ├───┤      └╥┘┌─┐
q_1: ┤ X ├───────╫─┤M├───
     └───┘┌─┐    ║ └╥┘
q_2: ─────┤M├────╫──╫────
          └╥┘┌─┐ ║  ║
q_3: ──────╫─┤M├─╫──╫────
     ┌───┐ ║ └╥┘ ║  ║ ┌─┐
q_4: ┤ X ├─╫──╫──╫──╫─┤M├
     └───┘ ║  ║  ║  ║ └╥┘
c: 5/══════╩══╩══╩══╩══╩═
           2  3  0  1  4
```

Debajo de cada medición está el bit donde cae el resultado. La correspondencia
la eliges tú: aquí solo el qubit 1 se mide, y su resultado va al bit 0:

```python
qc2 = QuantumCircuit(3, 1)
qc2.x([0, 2])
qc2.measure(1, 0)
print(qc2.draw())
```

```text
     ┌───┐
q_0: ┤ X ├───
     └───┘┌─┐
q_1: ─────┤M├
     ┌───┐└╥┘
q_2: ┤ X ├─╫─
     └───┘ ║
c: 1/══════╩═
           0
```

También existe la clase `Measure`, la misma operación como instrucción, para
añadirla con `append` indicando qubits y bits:

```python
qc3 = QuantumCircuit(3, 1)
qc3.append(Measure(), [0], [0])
```

### Antes de ejecutar, apuesta

El primer circuito pone una X en los qubits 0, 1 y 4 y mide los cinco. ¿Qué
cadena devuelve `get_counts()` siempre?

<details>
<summary>Resultado</summary>

`'10011'`. Qiskit escribe el bit 0 a la derecha de la cadena, así que los bits
0, 1 y 4 en 1 se leen `10011`. La próxima lección explica este orden con calma.

</details>

```python
from qiskit.primitives import StatevectorSampler

sampler = StatevectorSampler(seed=7)
print(sampler.run([qc], shots=256).result()[0].data.c.get_counts())
```

```text
{'10011': 256}
```

## `measure_all` y `measure_active`

`measure_all` no necesita argumentos y sirve para circuitos sin bits clásicos:
crea un registro nuevo llamado `meas`, con un bit por qubit, añade una barrera y
guarda el qubit $i$ en el bit $i$.

Ojo: si el circuito ya tenía bits, `measure_all` añade `meas` aparte, y el
registro viejo se queda en cero, sin usar:

```python
qc = QuantumCircuit(3, 1)
qc.x([0, 2])
qc.measure_all()
print(qc.num_clbits)
print(qc.draw())
```

```text
4
        ┌───┐ ░ ┌─┐
   q_0: ┤ X ├─░─┤M├──────
        └───┘ ░ └╥┘┌─┐
   q_1: ──────░──╫─┤M├───
        ┌───┐ ░  ║ └╥┘┌─┐
   q_2: ┤ X ├─░──╫──╫─┤M├
        └───┘ ░  ║  ║ └╥┘
   c: 1/═════════╬══╬══╬═
                 ║  ║  ║
meas: 3/═════════╩══╩══╩═
                 0  1  2
```

Cuatro bits clásicos en total: uno de `c`, vacío, y tres de `meas`, donde caen
los resultados.

`measure_active` hace lo mismo, pero solo con los qubits que tienen alguna
operación, los que no están ociosos. Aquí el qubit 1 no se toca:

```python
qa = QuantumCircuit(3, 1)
qa.x([0, 2])
qa.measure_active()
print(qa.num_clbits)
print(qa.draw())
```

```text
3
        ┌───┐ ░ ┌─┐
   q_0: ┤ X ├─░─┤M├───
        └───┘ ░ └╥┘
   q_1: ──────░──╫────
        ┌───┐ ░  ║ ┌─┐
   q_2: ┤ X ├─░──╫─┤M├
        └───┘ ░  ║ └╥┘
   c: 1/═════════╬══╬═
                 ║  ║
meas: 2/═════════╩══╩═
                 0  1
```

El registro nuevo tiene 2 bits, no 3.

**Calcula.** `QuantumCircuit(4)` con `h(0)`, `cx(0, 2)` y `measure_active()`.
¿Cuántos bits tiene el registro nuevo?

<details>
<summary>Respuesta</summary>

2. Solo los qubits 0 y 2 tienen operaciones, así que se miden dos.

</details>

## Qué espera cada primitiva

Una regla que usarás todo el curso. Los circuitos que envías a `Sampler` deben
llevar mediciones: `Sampler` devuelve precisamente esos bits. Los que envías a
`Estimator` no deben llevarlas: `Estimator` añade por su cuenta lo necesario
para medir los observables que le pidas.

En el hardware de IBM también se puede medir a mitad de circuito. Lo verás con
los circuitos dinámicos.

## Tu turno

Tres ejercicios: predecir cuántos bits clásicos deja `measure_all`, elegir a qué
bit va cada qubit y preparar la misma pareja entrelazada para `Sampler` y para
`Estimator`.

```sh
rising pull qiskit/1.10
cd 1.10-bits-clasicos
rising watch
```

Los otros dos son `qiskit/1.11` y `qiskit/1.12`.

## Para pensar

- ¿Por qué `Sampler` necesita que el circuito termine en mediciones y
  `Estimator` no las admite? Piensa en lo que devuelve cada uno.
- En tu proyecto Ising quieres la magnetización media de la cadena. ¿Usarías
  `Sampler` o `Estimator`, y qué le pasarías?

## Resumen

- Se mide en la base $Z$: `0` con $|\langle q|0\rangle|^2$, `1` con $|\langle
  q|1\rangle|^2$.
- `measure(qubits, bits)` da control total; `Measure()` es la misma operación
  para `append`.
- `measure_all()` crea el registro `meas` y una barrera; `measure_active()` mide
  solo los qubits usados.
- `Sampler` necesita mediciones; `Estimator` no las admite.

Para seguir por tu cuenta:

- Mide un estado de Bell en la base $X$: añade una H a cada qubit antes de
  `measure_all()` y compara los conteos con los de la base $Z$.
- Genera un `random_circuit(4, 3, measure=True)` de `qiskit.circuit.random` y
  cuenta cuántas mediciones tiene.
- La
  [guía original de IBM](https://quantum.cloud.ibm.com/docs/en/guides/measure-qubits).
