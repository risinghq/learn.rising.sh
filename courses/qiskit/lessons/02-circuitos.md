# Construir circuitos

Ya armaste un estado de Bell con `h`, `cx` y `measure_all`. Ahora verás qué
guarda un `QuantumCircuit` por dentro, cómo combinar circuitos en otros mayores
y cómo usar parámetros para no reconstruir el mismo circuito cien veces.

Necesitas lo de la lección anterior: `QuantumCircuit`, puertas básicas,
`measure_all` y `StatevectorSampler`.

## Qué guarda un circuito

Un `QuantumCircuit` es una colección de qubits y bits clásicos más una lista de
instrucciones. `QuantumCircuit(2)` crea dos qubits, del qubit 0 al qubit 1.

También puedes agruparlos en registros con nombre, `QuantumRegister` y
`ClassicalRegister`, y combinar varios en un mismo circuito. `find_bit` dice el
índice global de un bit y a qué registro pertenece:

```python
from qiskit import QuantumCircuit
from qiskit.circuit import QuantumRegister, ClassicalRegister

qr1 = QuantumRegister(2, "qreg1")
qr2 = QuantumRegister(1, "qreg2")
cr1 = ClassicalRegister(3, "creg1")
combined = QuantumCircuit(qr1, qr2, cr1)

bit = combined.find_bit(qr2[0])
print("Índice:", bit.index)
print("Registro:", bit.registers)
```

```text
Índice: 2
Registro: [(QuantumRegister(1, 'qreg2'), 0)]
```

El único qubit de `qreg2` es el qubit 2 del circuito: los registros se
concatenan en el orden en que se pasan.

## La lista de instrucciones

Cada puerta que añades queda en la lista `data` del circuito. Cada elemento es
un `CircuitInstruction`: una operación y los qubits sobre los que actúa. Las
operaciones pueden traer una definición en términos de puertas más básicas. La
X, por ejemplo, es el caso particular $U(\pi, 0, \pi)$:

```python
qc = QuantumCircuit(2)
qc.x(0)
print(qc.data[0].operation.name, qc.data[0].qubits)
print(qc.data[0].operation.definition)
```

```text
x (<Qubit register=(2, "q"), index=0>,)
   ┌──────────┐
q: ┤ U(π,0,π) ├
   └──────────┘
```

Una diferencia de diseño que conviene recordar: las instrucciones son fijas, y
sus métodos devuelven instrucciones nuevas. Los circuitos se construyen línea a
línea, y la mayoría de sus métodos los modifican.

## Combinar circuitos

`append` añade cualquier instrucción, con la lista de qubits sobre los que
actúa. `compose` une dos circuitos, eligiendo sobre qué qubits cae cada uno:

```python
from qiskit.circuit.library import HGate

qc.append(HGate(), [0])

qc_a = QuantumCircuit(4)
qc_a.x(0)
qc_b = QuantumCircuit(2, name="qc_b")
qc_b.y(0)
qc_b.z(1)
combined = qc_a.compose(qc_b, qubits=[1, 3])
print(combined.draw())
```

```text
     ┌───┐
q_0: ┤ X ├
     ├───┤
q_1: ┤ Y ├
     └───┘
q_2: ─────
     ┌───┐
q_3: ┤ Z ├
     └───┘
```

El circuito `qc_b` cayó sobre los qubits 1 y 3 de `qc_a`. Ojo: `compose`
devuelve un circuito nuevo y no modifica ninguno de los dos, salvo que pases
`inplace=True`.

Para organizar un circuito grande puedes empaquetarlo: `to_instruction`
convierte un circuito en una sola instrucción que cabe en `append`. Si el
circuito es unitario, `to_gate` lo convierte en puerta, que trae métodos extra.
`control`, por ejemplo, le añade un qubit de control:

```python
inst = qc_b.to_instruction()
qc_a.append(inst, [1, 3])

gate = qc_b.to_gate().control()
qc_a.append(gate, [0, 1, 3])
print(qc_a.draw())
```

```text
       ┌───┐
q_0: ──┤ X ├──────■────
     ┌─┴───┴─┐┌───┴───┐
q_1: ┤0      ├┤0      ├
     │       ││       │
q_2: ┤  qc_b ├┤  qc_b ├
     │       ││       │
q_3: ┤1      ├┤1      ├
     └───────┘└───────┘
```

La segunda caja `qc_b` solo actúa cuando el qubit 0 vale 1. Para ver qué hay
dentro de una caja, `decompose` expande cada instrucción en su definición y
devuelve un circuito nuevo:

```python
print(qc_a.decompose().draw())
```

```text
     ┌──────────┐
q_0: ┤ U(π,0,π) ├─────────■─────────■───────
     └──┬───┬───┘┌─────┐┌─┴─┐┌───┐  │
q_1: ───┤ Y ├────┤ Sdg ├┤ X ├┤ S ├──┼───────
        └───┘    └─────┘└───┘└───┘  │
q_2: ───────────────────────────────┼───────
        ┌───┐     ┌───┐           ┌─┴─┐┌───┐
q_3: ───┤ Z ├─────┤ H ├───────────┤ X ├┤ H ├
        └───┘     └───┘           └───┘└───┘
```

**Piensa.** `a = QuantumCircuit(2)`, `b.h(0)`, `c = a.compose(b)`. ¿Cuántas
instrucciones tiene `a`?

<details>
<summary>Respuesta</summary>

Cero. `compose` devuelve un circuito nuevo, `c`, que lleva la H. `a` no se
modifica, salvo que pases `inplace=True`.

</details>

## Profundidad

La profundidad de un circuito cuenta cuántas capas de puertas, ejecutadas en
paralelo, hacen falta para completarlo. Dos puertas sobre qubits distintos caben
en la misma capa; sobre el mismo qubit, van una detrás de otra.

### Antes de calcularla, apuesta

Este circuito tiene seis puertas: una H sobre el qubit 0, una X sobre el 1, una
Y sobre el 2, una CX de 0 a 1, una Z sobre el 2 y otra H sobre el 1. ¿Qué
devuelve `qc.depth()`?

<details>
<summary>Resultado</summary>

3. Capa 1: H, X e Y a la vez, en qubits distintos. Capa 2: la CX entre 0 y 1,
   con la Z del qubit 2 en paralelo. Capa 3: la H del qubit 1, que espera a la
   CX. Si dijiste 6, contaste puertas, no capas.

</details>

```python
qc = QuantumCircuit(3)
qc.h(0)
qc.x(1)
qc.y(2)
qc.cx(0, 1)
qc.z(2)
qc.h(1)
print(qc.draw())
print(qc.depth())
```

```text
     ┌───┐
q_0: ┤ H ├──■───────
     ├───┤┌─┴─┐┌───┐
q_1: ┤ X ├┤ X ├┤ H ├
     ├───┤├───┤└───┘
q_2: ┤ Y ├┤ Z ├─────
     └───┘└───┘
3
```

Cada puerta tarda un tiempo, así que la profundidad se parece al tiempo de
ejecución. Por eso es una de las cantidades que deciden si un circuito
funcionará bien en un dispositivo ruidoso.

**Calcula.** ¿Y este? `h(0)`, `cx(0, 1)`, `cx(1, 2)` y `x(0)`.

<details>
<summary>Respuesta</summary>

3. Capa 1: la H. Capa 2: la primera CX. Capa 3: la segunda CX, y la X del qubit
   0 cabe en la misma capa porque usa otro qubit.

</details>

## Circuitos con parámetros

Muchos algoritmos ejecutan muchas variantes del mismo circuito, y construir y
optimizar cada una saldría caro. Un `Parameter` es un número aún sin definir:
construyes y optimizas el circuito una sola vez, con el parámetro dentro, y
`assign_parameters` le da un valor concreto justo antes de ejecutar.

```python
from qiskit.circuit import Parameter
from qiskit.transpiler import generate_preset_pass_manager

angle = Parameter("angle")
qc = QuantumCircuit(1)
qc.rx(angle, 0)
qc = generate_preset_pass_manager(optimization_level=3, basis_gates=["u", "cx"]).run(qc)

circuits = [qc.assign_parameters({angle: v}) for v in range(100)]
print(qc.parameters)
```

```text
ParameterView([Parameter(angle)])
```

Así generas cien variantes en un bucle sin volver a optimizar. El atributo
`parameters` lista los parámetros que siguen libres.

Los circuitos de la biblioteca traen parámetros con nombres por defecto, como
`x[0]`. Para renombrarlos crea un `ParameterVector` con el prefijo que quieras y
asígnalo con `assign_parameters`:

```python
from qiskit.circuit import ParameterVector
from qiskit.circuit.library import z_feature_map

feature = z_feature_map(2)
print(feature.parameters)
feature = feature.assign_parameters(parameters=ParameterVector("hi", 2))
print(feature.parameters)
```

```text
ParameterView([ParameterVectorElement(x[0]), ParameterVectorElement(x[1])])
ParameterView([ParameterVectorElement(hi[0]), ParameterVectorElement(hi[1])])
```

## Tu turno

Tres ejercicios: predecir la profundidad de un circuito leyendo su lista de
instrucciones, preparar un GHZ de 6 qubits en menos capas y derivar 21 circuitos
de uno solo con un parámetro.

```sh
rising pull qiskit/1.7
cd 1.7-profundidad
rising watch
```

Los otros dos son `qiskit/1.8` y `qiskit/1.9`.

## Para pensar

- ¿Por qué a un computador cuántico real le importa más la profundidad que el
  número total de puertas?
- En tu proyecto Ising, cada paso de tiempo es el mismo circuito con otros
  ángulos. ¿Cómo usarías `compose` y `Parameter` para construir 10 pasos?

## Resumen

- Un circuito es una colección de qubits más una lista de instrucciones, en
  `data`.
- `append`, `compose`, `to_instruction`, `to_gate().control()` y `decompose`
  combinan y organizan circuitos.
- `depth()` cuenta capas en paralelo, no puertas.
- `Parameter` y `assign_parameters`: optimizar una vez, ejecutar muchas.

Para seguir por tu cuenta:

- Construye un GHZ de 5 qubits, conviértelo con `to_gate()` y úsalo dos veces en
  un circuito de 10 qubits con `append`. Compara `depth()` antes y después de
  `decompose()`.
- Crea un circuito con dos parámetros $\theta$ y $\phi$ y genera una cuadrícula
  de $10 \times 10$ variantes con `assign_parameters`.
- La
  [guía original de IBM](https://quantum.cloud.ibm.com/docs/en/guides/construct-circuits).
