# Por qué hay que transpilar

Un circuito, tal como lo escribes, no cabe en un chip real: usa puertas que el
procesador no tiene y junta qubits que no están conectados. Transpilar es
reescribir el circuito para que encaje en un dispositivo concreto y sufra lo
menos posible el ruido.

Necesitas saber construir un `QuantumCircuit`. Todo se hace en tu computadora,
sin cuenta.

## El circuito ISA

Partes de un circuito con las instrucciones que te resulten cómodas. Terminas
con otro que solo usa las instrucciones disponibles en el backend elegido. Ese
resultado es un circuito ISA.

Un circuito ISA cumple dos condiciones:

- Solo contiene instrucciones que el `Target` del backend admite: sus puertas
  base, mediciones, resets y operaciones de control de flujo.
- Respeta la conectividad del hardware, el `CouplingMap`: cada puerta de dos
  qubits actúa sobre un par de qubits unidos en el chip.

Al enviar un trabajo a un backend de IBM, el servicio exige que el circuito sea
ISA.

## Pases y pass managers

El transpilador es modular. Cada transformación es un pase, por ejemplo unir las
puertas de un qubit seguidas en una sola. Un `PassManager` guarda una lista de
pases y los aplica en orden: la salida de uno es la entrada del siguiente. Un
`StagedPassManager` organiza varios pass managers en etapas.

El transpilador prediseñado de Qiskit tiene seis etapas:

1. `init`: prepara el circuito, por ejemplo convirtiendo las puertas de tres o
   más qubits en puertas de uno y dos.
2. `layout`: asigna cada qubit virtual a un qubit físico del chip.
3. `routing`: inserta SWAP para que cada puerta de dos qubits caiga entre
   vecinos.
4. `translation`: traduce a las puertas base.
5. `optimization`: busca descomposiciones más eficientes.
6. `scheduling`: tiene en cuenta los tiempos de espera de cada qubit.

Qué pases se encadenan, y en qué orden, cambia mucho el resultado.

**Piensa.** Tu circuito tiene una `cx` entre dos qubits que el layout colocó en
los físicos 0 y 4 de un chip en forma de T, donde el 4 solo es vecino del 3.
¿Qué etapa la hace posible?

<details>
<summary>Respuesta</summary>

El routing. El 0 y el 4 no son vecinos, así que el routing inserta SWAP para
acercar sus estados por el camino 0-1-3-4.

</details>

## Transpilar

La forma recomendada es crear un pass manager por etapas con
`generate_preset_pass_manager` y llamar a su método `run` con el circuito. El
primer argumento es el nivel de optimización, de 0 a 3, opcional y con valor 2
por defecto. A más nivel, mejores circuitos y más tiempo de transpilación.

La alternativa más simple es la función `transpile`, que por dentro hace lo
mismo.

### Antes de ejecutar, apuesta

Vas a transpilar el circuito de una Hadamard seguida de una Toffoli para
`FakeFez`, un simulador con las puertas base de un chip de IBM. ¿Qué puertas
quedan en el resultado?

<details>
<summary>Resultado</summary>

Solo `cz`, `rz` y `sx`, las puertas base de `FakeFez`. La Hadamard y la Toffoli
desaparecen: ninguna es una instrucción del chip.

</details>

```python
from qiskit import QuantumCircuit, transpile
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_ibm_runtime.fake_provider import FakeFez

qc = QuantumCircuit(3)
qc.h(0)
qc.ccx(0, 1, 2)
backend = FakeFez()

pm = generate_preset_pass_manager(optimization_level=2, backend=backend)
isa = pm.run(qc)

isa2 = transpile(qc, backend, optimization_level=2)
print(sorted(isa.count_ops()))
```

La salida debería ser `['cz', 'rz', 'sx']`: solo puertas base del chip. El
transpilador es heurístico, así que algún detalle de un circuito transpilado
puede variar entre máquinas, pero aquí solo pueden salir puertas de la base.

**Piensa.** Tienes que transpilar 10 000 circuitos pequeños lo más rápido
posible y la calidad no es crítica. ¿Qué nivel eliges?

<details>
<summary>Respuesta</summary>

0 o 1. Los niveles bajos transpilan rápido; el nivel 3 gana calidad a cambio de
tiempo.

</details>

## Preguntar al target

El `Target` no solo sabe qué puertas entiende el chip: sabe en qué qubits puede
aplicar cada una. `instruction_supported` recibe el nombre de la puerta y la
tupla de índices de sus qubits, así que distingue una `cz` entre vecinos de otra
entre qubits sin arista:

```python
target = backend.target
print(target.instruction_supported("cz", (0, 1)))
print(target.instruction_supported("cz", (0, 2)))
```

```text
True
False
```

Para recorrer las instrucciones de un circuito se usa `qc.data`; cada una trae
su operación y sus qubits. Son objetos `Qubit`, no índices: el índice se pide
con `find_bit`:

```python
for inst in qc.data:
    qubits = tuple(qc.find_bit(q).index for q in inst.qubits)
    print(inst.operation.name, qubits)
```

```text
h (0,)
ccx (0, 1, 2)
```

## Tu turno

Tres ejercicios: transpilar el circuito de la lección con cada nivel y comparar
las `cz`, arreglar un pass manager al que le falta el backend, y escribir la
función que decide si un circuito es ISA consultando el `Target`.

```sh
rising pull qiskit/4.1
cd 4.1-cz-por-nivel
rising watch
```

Los otros dos son `qiskit/4.2` y `qiskit/4.3`.

## Para pensar

- ¿Por qué crees que IBM exige circuitos ISA en lugar de transpilarlos ella
  misma en todos los casos?
- Tu proyecto Ising usa `rzz`, que `FakeFez` no tiene. ¿En qué se convertirá y
  cómo afectará a la profundidad?

## Resumen

- Transpilar adapta el circuito a un chip y lo optimiza contra el ruido.
- El resultado debe ser ISA: solo instrucciones del `Target`, respetando el
  `CouplingMap`.
- Los pases se agrupan en `PassManager`, y estos en seis etapas.
- Lo habitual es `generate_preset_pass_manager(nivel, backend).run(qc)`, o
  `transpile` directamente.

Para seguir por tu cuenta:

- Transpila el circuito de la lección para `FakeFez` con los niveles 0 a 3 y
  compara `count_ops()` y `depth()`.
- Mide el tiempo de `pm.run(qc)` en cada nivel para un `efficient_su2(50)`.
- Guía original:
  [transpile](https://quantum.cloud.ibm.com/docs/en/guides/transpile).
