# La biblioteca de circuitos

La biblioteca de circuitos de Qiskit es una colección de bloques listos para
usar: te ahorra tiempo de investigación, de escritura y de depuración. Aquí
recorres sus familias.

Necesitas saber construir circuitos con puertas y componerlos.

La biblioteca incluye circuitos populares, circuitos difíciles de simular
clásicamente, circuitos para medir el rendimiento del hardware y hasta
aritmética.

## Puertas estándar

La biblioteca también contiene las puertas estándar: desde las fundamentales,
como `UGate`, hasta puertas de muchos qubits que normalmente hay que construir
con puertas de uno y dos. Para añadir una puerta importada usas `append`:
primero la puerta y luego la lista de qubits.

```python
from qiskit import QuantumCircuit
from qiskit.circuit.library import HGate, MCXGate

qc = QuantumCircuit(4)
qc.append(HGate(), [0])
qc.append(MCXGate(3), [0, 1, 2, 3])
print(qc.draw())
```

```text
     ┌───┐
q_0: ┤ H ├──■──
     └───┘  │
q_1: ───────■──
            │
q_2: ───────■──
          ┌─┴─┐
q_3: ─────┤ X ├
          └───┘
```

`MCXGate(3)` es una X con tres controles.

## Circuitos N-local

Los circuitos N-local alternan capas de rotaciones de un qubit con capas de
puertas que entrelazan. Se usan mucho en los algoritmos variacionales, porque
producen una gran variedad de estados: el algoritmo ajusta los ángulos hasta
encontrar el estado que busca.

```python
from qiskit.circuit.library import n_local

two_local = n_local(3, "rx", "cz")
```

### Antes de contarlos, apuesta

Por defecto el bloque se repite varias veces. ¿Cuántos parámetros crees que
tiene `two_local`?

<details>
<summary>Resultado</summary>

Doce. El bloque se repite tres veces y se termina con una capa de rotaciones:
cuatro capas de tres ángulos. Si dijiste nueve, olvidaste la capa final.

</details>

```python
print(two_local.num_parameters)
bound = two_local.assign_parameters({p: 0 for p in two_local.parameters})
print(bound.count_ops())
print(n_local(3, "rx", "cz", reps=1, entanglement="linear").count_ops())
```

```text
12
OrderedDict({'rx': 12, 'cz': 9})
OrderedDict({'rx': 6, 'cz': 2})
```

Como cualquier circuito con parámetros, los ángulos se asignan con un
diccionario de parámetro a número. `reps` fija las repeticiones y `entanglement`
la forma de entrelazar: `"full"` conecta todos los pares, como en los nueve `cz`
de arriba, y `"linear"` solo vecinos.

Mueve el deslizador para cambiar las repeticiones: las capas de rotación son
siempre una más, y los parámetros crecen con ellas.

```figure
09-biblioteca
```

**Calcula.** ¿Cuántos parámetros tiene `n_local(5, "ry", "cz", reps=2)`?

<details>
<summary>Respuesta</summary>

Son 15: con `reps=2` hay tres capas de rotación, una más que las repeticiones,
de cinco ángulos cada una: $3 \cdot 5 = 15$.

</details>

## Codificar datos

Los circuitos de codificación cargan datos clásicos en estados cuánticos, para
el aprendizaje automático cuántico. Hay tres estrategias:

- **Amplitud**: cada número va a la amplitud de un estado de la base. Guarda
  $2^n$ números en $n$ qubits, pero prepararlo puede costar un circuito muy
  profundo.
- **Base**: el entero $k$ se codifica preparando el estado $|k\rangle$.
- **Ángulo**: cada número es el ángulo de una rotación. En los computadores
  actuales se usa mucho, por ejemplo con `zz_feature_map`.

```python
from qiskit.circuit.library import zz_feature_map

features = [0.2, 0.4, 0.8]
feature_map = zz_feature_map(feature_dimension=len(features))
print(feature_map.num_parameters)
encoded = feature_map.assign_parameters(features)
print(encoded.count_ops())
```

```text
3
OrderedDict({'p': 12, 'cx': 12, 'h': 6})
```

## Evolución temporal

Los circuitos de evolución temporal simulan cómo cambia un estado bajo un
hamiltoniano. Sirven para estudiar transporte de calor o transiciones de fase, y
son la base de estados de química y del algoritmo QAOA. `PauliEvolutionGate`
construye la puerta $e^{-iHt}$:

```python
from qiskit.circuit.library import PauliEvolutionGate
from qiskit.quantum_info import SparsePauliOp

state = QuantumCircuit(3)
state.h(1)
hamiltonian = SparsePauliOp(["ZZI", "IZZ"])
evolution = PauliEvolutionGate(hamiltonian, time=1)
state.compose(evolution, inplace=True)
print(state.count_ops())
```

```text
OrderedDict({'h': 1, 'PauliEvolution': 1})
```

## Circuitos de referencia

Otros circuitos miden qué tan bien funciona el hardware, o qué tan difícil es un
problema. El volumen cuántico ejecuta circuitos aleatorios de cierto tipo:
cuanto más grande el circuito que el computador ejecuta bien, mayor el puntaje.
Los circuitos IQP, difíciles de simular clásicamente, ponen puertas diagonales
entre dos capas de Hadamard. Y hay más, como el operador de Grover y el circuito
de Fourier checking.

```python
from qiskit.circuit.library import quantum_volume

qv = quantum_volume(4)
print(qv.count_ops())
```

```text
OrderedDict({'unitary': 8})
```

## Aritmética

La biblioteca también tiene circuitos aritméticos, útiles en estimación de
amplitud o en el algoritmo HHL. `FullAdderGate(3)` suma dos números de tres
bits, `a` y `b`, y deja el resultado en el registro `b`, con un qubit de acarreo
de entrada y otro de salida.

### Antes de medir, apuesta

Preparamos $a = 6$ y $b = 5$, que suman 11. Como `b` tiene solo tres bits, ¿qué
número esperas leer al medir `b` junto con `cout` en un registro de cuatro bits?

<details>
<summary>Resultado</summary>

Once. Los tres bits bajos quedan en `b` y el cuarto, el acarreo, en `cout`. Si
midiéramos solo `b`, saldría 3.

</details>

```python
from qiskit import ClassicalRegister, QuantumRegister
from qiskit.circuit.library import FullAdderGate
from qiskit.primitives import StatevectorSampler

cin = QuantumRegister(1, "cin")
a = QuantumRegister(3, "a")
b = QuantumRegister(3, "b")
cout = QuantumRegister(1, "cout")
res = ClassicalRegister(4, "res")
circuit = QuantumCircuit(cin, a, b, cout, res)
circuit.initialize(6, a)
circuit.initialize(5, b)
circuit.append(FullAdderGate(3), circuit.qubits)
circuit.measure([*b, *cout], res)

result = StatevectorSampler(seed=7).run([circuit], shots=1024).result()
print(result[0].data.res.get_int_counts())
```

```text
{11: 1024}
```

El sumador espera los qubits en el orden `cin`, `a`, `b`, `cout`.
`initialize(6, a)` prepara el estado $|6\rangle$ del registro `a`, y medir
`[*b, *cout]` junta los tres bits de `b` con el acarreo.

## Tu turno

Tres ejercicios sobre la biblioteca: predecir cuántos parámetros tiene un
circuito N-local y comprobarlo, cambiar sus argumentos para que sea más barato
(8 parámetros y solo 3 puertas de dos qubits) y escribir una función que sume
dos números con el sumador.

```sh
rising pull qiskit/2.10
cd 2.10-parametros-nlocal
rising watch
```

Los otros dos son `qiskit/2.11` y `qiskit/2.12`.

## Para pensar

- ¿Por qué la capa de rotaciones final no lleva entrelazamiento después?
- Para cargar 1024 números en 10 qubits solo sirve la codificación en amplitud.
  ¿Qué precio se paga?

## Resumen

- Las puertas estándar se añaden con `append`.
- Los circuitos N-local y de codificación traen parámetros: las capas de
  rotación son una más que las repeticiones.
- Hay circuitos de evolución temporal (`PauliEvolutionGate`) y de referencia
  (`quantum_volume`).
- Y hasta aritmética: `FullAdderGate` suma registros, con el acarreo en `cout`.

Para seguir por tu cuenta:

- Dibuja `n_local(3, "ry", "cx", entanglement="linear", reps=1)` y compáralo con
  el de la lección.
- Repite la suma de tres bits con 7 y 7. ¿Cuántos bits necesita el resultado y
  en qué registro queda?
- La
  [guía original de IBM](https://quantum.cloud.ibm.com/docs/en/guides/circuit-library).
