# Backend y Target

Para producir un circuito ISA, el transpilador necesita saber cómo es el
procesador. Esa información vive en dos objetos: el `Target`, que guarda todas
las restricciones del dispositivo, y el `Backend`, que contiene un `Target` más
la interfaz para enviar trabajos.

Necesitas las lecciones anteriores de esta unidad.

## El Target

El `Target` guarda:

- las instrucciones que el dispositivo ejecuta,
- la conectividad de sus qubits,
- y la información de tiempos y errores de cada instrucción.

Cuanta más información tenga el `Target`, mejor puede trabajar el transpilador,
aunque como muchos de sus algoritmos son estocásticos, no hay garantía de
encontrar el mejor circuito.

## El mapa de acoplamiento

El mapa de acoplamiento es un grafo: dice qué qubits están conectados y pueden
hacer puertas de dos qubits entre sí. A veces es dirigido, pero el transpilador
siempre puede invertir una puerta añadiendo puertas de un qubit.

Un `efficient_su2` de 12 qubits con entrelazamiento circular necesita un anillo:
cada qubit habla con el siguiente, y el último con el primero.

### Antes de ejecutar, apuesta

Con el nivel 0 y solo el mapa de acoplamiento de `FakeSherbrooke`, el layout
trivial pone los qubits uno, dos, tres... en línea sobre el chip. ¿Cuántos
`swap` inserta el routing?

<details>
<summary>Resultado</summary>

Veintipico. Con el nivel 1, `VF2Layout` y `SabreLayout` encuentran un layout
casi en anillo: quedan un par de SWAP, muchos menos que con el nivel 0.

</details>

```python
from qiskit import QuantumCircuit, transpile
from qiskit.circuit.library import efficient_su2
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_ibm_runtime.fake_provider import FakeSherbrooke

target = FakeSherbrooke().target
qc = efficient_su2(12, entanglement="circular", reps=1)
coupling_map = target.build_coupling_map()
for level in (0, 1):
    pm = generate_preset_pass_manager(level, coupling_map=coupling_map, seed_transpiler=12345)
    print(level, pm.run(qc).count_ops()["swap"])
```

## Instrucciones soportadas

Cada computador soporta un conjunto limitado de instrucciones, que debe ser
universal: cualquier operación se puede descomponer en ellas. El pase
`BasisTranslator` hace la traducción.

```python
print(sorted(target.operation_names))
```

```text
['delay', 'ecr', 'for_loop', 'id', 'if_else', 'measure', 'reset', 'rz', 'switch_case', 'sx', 'x']
```

Sherbrooke usa `rz`, `sx` y `x` en un qubit, y `ecr`, la puerta de resonancia
cruzada con eco, en dos: es la parte que entrelaza dentro de una CX. También
admite `delay`, medición, reset y control de flujo. Otros procesadores usan
`cz`, como Fez, Torino o los Heron. Puedes pasar `basis_gates` como argumento, y
las `cx` se descompondrán en `ecr` más puertas de un qubit.

## Errores del dispositivo

El `Target` también guarda las propiedades de cada instrucción en cada qubit o
par de qubits:

```python
print(target["ecr"][(1, 0)])
```

```text
InstructionProperties(duration=5.333333333333332e-07, error=0.007494257741828603)
```

La ECR entre los qubits 1 y 0 dura unos 533 ns y tiene un error de 0,75 %.
Fíjate en que la ECR es direccional: el par (1, 0) no es lo mismo que el (0, 1).
Con esa información, el pase `VF2PostLayout` elige los qubits físicos con menos
error.

También puedes construir un `Target` desde cero con `Target.from_configuration`
y copiarle los errores de otro.

**Piensa.** Le das al transpilador solo el `coupling_map`, sin puertas base. ¿Es
el resultado un circuito ISA para Sherbrooke?

<details>
<summary>Respuesta</summary>

No: respeta la conectividad, que es para lo que sirve el mapa, pero puede llevar
puertas que el chip no ejecuta, como `cx` o `h`. Sin puertas base no hay
traducción. Lo más simple es pasar `backend` o `target`.

</details>

## Un backend propio

Qiskit no depende del fabricante: cualquiera puede describir su propio
dispositivo. Las piezas son dos:

- Un `BackendV2`, con cuatro partes: un `Target`, `max_circuits` (el máximo de
  circuitos por trabajo), un método `run` y unas opciones por defecto.
- El `Target`, que se llena con `add_instruction`: para cada puerta, un
  diccionario de los qubits donde está disponible, con su error y su duración.

Cuando el backend vive tras un servicio, una clase propia puede encargarse de
entregar los objetos backend y gestionar las credenciales.

Este backend es una cadena de tres qubits, 0-1-2, con `rz`, `sx`, `x`, medición
y `cz` entre vecinos:

```python
from qiskit.providers import BackendV2, Options
from qiskit.transpiler import Target, InstructionProperties
from qiskit.circuit.library import XGate, SXGate, RZGate, CZGate
from qiskit.circuit import Measure, Parameter


class MiBackend(BackendV2):
    def __init__(self):
        super().__init__(name="mi_backend")
        self._target = Target("cadena de 3", num_qubits=3)
        self._target.add_instruction(
            RZGate(Parameter("t")),
            {(q,): InstructionProperties(error=0.0, duration=0.0) for q in range(3)},
        )
        for gate in (XGate(), SXGate(), Measure()):
            self._target.add_instruction(gate, {(q,): None for q in range(3)})
        self._target.add_instruction(
            CZGate(),
            {(0, 1): InstructionProperties(error=5e-3), (1, 2): InstructionProperties(error=5e-3)},
        )

    @property
    def target(self):
        return self._target

    @property
    def max_circuits(self):
        return None

    @classmethod
    def _default_options(cls):
        return Options(shots=1024)

    def run(self, circuit, **kwargs):
        raise NotImplementedError


qc = QuantumCircuit(3)
qc.h(0)
qc.cx(0, 2)
print(sorted(transpile(qc, MiBackend()).count_ops()))
```

```text
['cz', 'rz', 'sx']
```

El resultado usa solo puertas base que declaraste en el `Target`.

La `cx` une los qubits 0 y 2, que no son vecinos en la cadena: el transpilador
los coloca en dos físicos contiguos, así que no hacen falta SWAP, y traduce la
`cx` a una `cz` más puertas de un qubit. La `x` está en el `Target`, pero el
transpilador solo la usa cuando una secuencia de puertas de un qubit equivale,
salvo rotaciones Z, a una `x`; aquí ninguna lo hace, y por eso no aparece. Todo
salió de la información del `Target`.

## Un backend de varios chips

La guía original construye un backend más ambicioso: tres chips, cada uno con
conectividad heavy hex, generada con la biblioteca `rustworkx`. Dentro de cada
chip la puerta de dos qubits es `cz`; entre chips, `ecr`, en un solo enlace. Al
transpilar un GHZ de 50 qubits, el resultado mezcla las dos puertas y necesita
SWAP para cruzar entre chips.

`plot_gate_map` y `plot_circuit_layout` dibujan estos dispositivos y qué qubits
usó el circuito; necesitan Graphviz. Con `rustworkx` puedes inventar cualquier
geometría, como un toro de 20 × 20.

**Piensa.** Un backend es un `Target` más la forma de ejecutar circuitos. ¿Qué
parte del backend no puede cambiar el circuito transpilado?

<details>
<summary>Respuesta</summary>

El método `run`: solo envía trabajos al dispositivo. El transpilador lee el
`Target`, no `run`.

</details>

## Tu turno

Tres ejercicios: completar el backend de tres qubits de la lección para que
traduzca una `cx` entre los extremos sin SWAP, quitar del `Target` el par
averiado de un anillo para que el transpilador lo esquive, y escribir una
función que construye el `Target` de una cadena de cualquier tamaño.

```sh
rising pull qiskit/4.10
cd 4.10-mi-backend
rising watch
```

Los otros dos son `qiskit/4.11` y `qiskit/4.12`.

## Para pensar

- Un qubit de tu chip se vuelve ruidoso a mitad del día. ¿Qué cambiarías en el
  `Target` para que el transpilador lo evite, y qué perderías?
- Tu cadena Ising tiene vecinos en línea. ¿Qué tendría que tener un `Target`
  para que el transpilador no necesite ningún SWAP con ella?

## Resumen

- Un backend es un `Target` más la forma de ejecutar.
- El `Target` describe instrucciones, conectividad, errores y tiempos.
- El mapa de acoplamiento decide cuántos SWAP harán falta.
- Con `add_instruction` puedes describir cualquier dispositivo, real o
  imaginario.

Para seguir por tu cuenta:

- Amplía `MiBackend` a una cadena de 5 qubits y transpila un GHZ de 5: ¿cuántos
  SWAP hacen falta?
- Copia el `FakeLOCCBackend` de la guía original y dibújalo con `plot_gate_map`
  (necesita Graphviz).
- Guías originales:
  [represent quantum computers](https://quantum.cloud.ibm.com/docs/en/guides/represent-quantum-computers)
  ·
  [custom backend](https://quantum.cloud.ibm.com/docs/en/guides/custom-backend).
