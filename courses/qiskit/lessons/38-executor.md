# Executor: la primitiva de bajo nivel

`Executor` muestrea registros de salida, como `Sampler`, pero sin supresión ni
mitigación de errores incorporadas. Forma parte del modelo de ejecución
dirigida: tú expresas la intención y `Executor` la sigue al pie de la letra.

Necesitas conocer `Sampler` y las cajas anotadas del modelo dirigido, de la
lección de opciones. Para el samplex hace falta el paquete `samplomatic`;
`Executor` está en beta y aún no tiene clase base en Qiskit.

## El programa cuántico

La entrada de `Executor` no es una lista de PUBs, sino un `QuantumProgram`: una
lista de tareas con un único número de disparos para todo el programa. Si
necesitas otro número de disparos, es otro programa, otro trabajo.

Un `CircuitItem` es un circuito con sus valores de parámetros, que se ejecuta
tal cual, sin aleatorizar:

```python
import numpy as np
from qiskit.circuit import QuantumCircuit, Parameter
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_ibm_runtime import Executor
from qiskit_ibm_runtime.quantum_program import QuantumProgram
from qiskit_ibm_runtime.fake_provider import FakeManilaV2

backend = FakeManilaV2()
circuit = QuantumCircuit(3)
circuit.h(0)
circuit.cx(0, 1)
circuit.cx(1, 2)
circuit.rz(Parameter("theta"), 0)
circuit.rz(Parameter("phi"), 1)
circuit.measure_all()
pm = generate_preset_pass_manager(backend=backend, optimization_level=0)

program = QuantumProgram(shots=1024)
program.append_circuit_item(pm.run(circuit), circuit_arguments=np.random.rand(10, 2))
```

Un `SamplexItem` lleva un circuito plantilla, un samplex que genera los
parámetros aleatorios en el servidor (por ejemplo para twirling) y los
argumentos del samplex. Se construye en dos pasos:
`generate_boxing_pass_manager` agrupa las puertas de dos qubits y las mediciones
en cajas anotadas, y `build` devuelve la plantilla y el samplex.

```python
from samplomatic import build
from samplomatic.transpiler import generate_boxing_pass_manager

pm.post_scheduling = generate_boxing_pass_manager(enable_gates=True, enable_measures=True)
template, samplex = build(pm.run(circuit))
program.append_samplex_item(
    template,
    samplex=samplex,
    samplex_arguments={"parameter_values": np.random.rand(10, 2)},
    shape=(28, 10),
)
```

La plantilla es un circuito equivalente con las puertas de un qubit convertidas
en parametrizadas; el samplex sabe generar los valores aleatorios.
`shape=(28, 10)` pide veintiocho aleatorizaciones por cada uno de los diez
juegos de parámetros.

### Antes de ver la forma, apuesta

El `CircuitItem` lleva diez juegos de dos parámetros, el programa usa 1024
disparos y el circuito mide tres bits. ¿Qué forma tiene el arreglo
`result[0]["meas"]`?

<details>
<summary>Resultado</summary>

`(10, 1024, 3)`: diez configuraciones, 1024 disparos y tres bits. Los ejes de
barrido van primero; los últimos son siempre disparos por bits.

</details>

```python
result = Executor(mode=backend).run(program).result()
print(result[0]["meas"].shape)
print(result[1]["meas"].shape, result[1]["measurement_flips.meas"].shape)
```

```text
(10, 1024, 3)
(28, 10, 1024, 3) (28, 10, 1, 3)
```

## Los resultados

La salida es un `QuantumProgramResult`, con una entrada por tarea, en el mismo
orden. Cada entrada es un diccionario con el nombre del registro como clave y un
arreglo NumPy de booleanos como valor.

Para el `SamplexItem`: 28 aleatorizaciones por 10 configuraciones por 1024
disparos por 3 bits. Y `measurement_flips.meas` guarda las inversiones de bit
que introdujo el twirling de mediciones, una por aleatorización. Se deshacen con
un XOR clásico; `Executor` no corrige nada por ti.

```python
unflipped = result[1]["meas"] ^ result[1]["measurement_flips.meas"]
```

## Ejes intrínsecos y extrínsecos

`Executor` también usa broadcasting, pero distingue dos tipos de ejes. Los
intrínsecos, a la derecha, los fija el tipo de dato: para dos parámetros, la
forma intrínseca es `(2,)`; para un escalar como un factor de ruido, `()`. Los
extrínsecos, a la izquierda, son tus barridos: solo ellos se combinan.

| Entrada            | Forma completa  | Extrínseca | Intrínseca |
| ------------------ | --------------- | ---------- | ---------- |
| `parameter_values` | (4, 1, 2)       | (4, 1)     | (2,)       |
| `noise_scale`      | (3,)            | (3,)       | ()         |
| combinado          | ·               | (4, 3)     | ·          |
| salida `meas`      | (4, 3, 1024, 4) | (4, 3)     | (1024, 4)  |

Cada configuración recibe todos los disparos; no se reparten.

## El parámetro `shape`

`shape` añade ejes de aleatorización. Si lo omites hay una ejecución por
configuración: aleatorizada, pero una sola, sin el beneficio de promediar.
Activar twirling no basta; hay que pedir varias aleatorizaciones. La regla:
`shape` debe poder obtenerse por broadcasting de las formas de entrada,
alineando por la derecha.

| Entrada extrínseca | `shape`    | Resultado                                    |
| ------------------ | ---------- | -------------------------------------------- |
| (10,)              | (10,)      | 10 configuraciones · 1 aleatorización        |
| (10,)              | (5, 10)    | 10 configuraciones · 5 aleatorizaciones      |
| (10,)              | (2, 3, 10) | 10 · 2×3 = 6 aleatorizaciones                |
| (4, 3)             | (2, 1, 3)  | 12 configuraciones · 2 (el 1 se expande a 4) |

**Piensa.** `parameter_values` con forma `(10, 2)` para dos parámetros,
`shape=(2, 14, 10)`, 1024 disparos y un registro de cuatro bits. ¿Qué forma
tiene la salida?

<details>
<summary>Respuesta</summary>

`(2, 14, 10, 1024, 4)`: los ejes extrínsecos `(2, 14, 10)` combinan el `shape`
con el barrido de diez configuraciones, y los intrínsecos son 1024 disparos por
cuatro bits.

</details>

## Ejemplo: PEC con Executor

El ejemplo avanzado de la guía hace cancelación probabilística de errores sobre
un circuito espejo de diez qubits: el circuito seguido de su inverso, que
idealmente devuelve todo a cero. Se crean dos versiones con cajas (una solo con
twirling, otra además con inyección de ruido), `NoiseLearnerV3` aprende el ruido
de las cajas y `Executor` ejecuta novecientas aleatorizaciones con factores de
ruido −1 para PEC. Resultado: con solo twirling, los valores esperados de $Z$
rondan 0,7; con PEC, 0,98. El ideal es 1.

## ¿Migrar de Sampler a Executor?

Sí, si haces experimentos a escala de utilidad y necesitas control fino y
reproducible del twirling, del aprendizaje e inyección de ruido o de los cambios
de base; o si necesitas algo que solo `Executor` ofrece. No, si quieres una
interfaz simple que gestione los errores por ti. `Executor` está en beta, y la
guía de migración cubre `Sampler`, no `Estimator`.

| Concepto             | `Sampler`                          | `Executor`                                       |
| -------------------- | ---------------------------------- | ------------------------------------------------ |
| Entrada              | lista de PUBs                      | `QuantumProgram`                                 |
| Parámetros           | `(circ, params, shots)`            | `append_circuit_item(circ, circuit_arguments=…)` |
| Twirling             | `options.twirling`                 | cajas anotadas + `append_samplex_item`           |
| Disparos             | por PUB o `run`                    | `QuantumProgram(shots=…)`                        |
| Datos                | `result[0].data.meas` (`BitArray`) | `result[0]["meas"]` (`np.ndarray`)               |
| Twirling de medición | se deshace solo                    | XOR con `measurement_flips.meas`                 |

## Las opciones de Executor

Son muy pocas, porque casi toda la intención vive en el samplex. Solo tres
grupos: `environment`, `execution` y `experimental`. Lo que cambia la forma de
los resultados, como los disparos o `meas_level`, se fija en el
`QuantumProgram`, no en las opciones. Desde la 0.48, `meas_level="both"` pide a
la vez mediciones clasificadas y analógicas.

```python
from qiskit_ibm_runtime.options_models import ExecutorOptions

options = ExecutorOptions(environment={"log_level": "INFO"}, execution={"init_qubits": True})
executor = Executor(mode=backend, options=options)
program = QuantumProgram(shots=1024, meas_level="both")
```

**Piensa.** Ejecutas un `SamplexItem` con twirling de mediciones y calculas los
conteos directamente de `result[0]["meas"]`. ¿Qué falta?

<details>
<summary>Respuesta</summary>

Deshacer las inversiones: los bits vienen con los flips del twirling aplicados.
Hay que hacer el XOR con `result[0]["measurement_flips.meas"]` antes de contar.

</details>

## Tu turno

Tres ejercicios con el procesador falso: ejecutar un `CircuitItem` y leer la
forma de sus resultados, pasar de dos a veinte aleatorizaciones con `shape` y
escribir la función que deshace el twirling de las mediciones con un XOR.

```sh
rising pull qiskit/6.16
cd 6.16-circuit-item
rising watch
```

Los otros dos son `qiskit/6.17` y `qiskit/6.18`.

## Para pensar

- `Executor` no decide por ti: todo lo que corrige, lo corriges tú. ¿Qué ventaja
  da eso sobre `Sampler` en un experimento reproducible?
- Con `shape` vacío obtienes una sola ejecución aleatorizada por configuración.
  ¿Por qué promediar varias aleatorizaciones mejora el resultado?

## Resumen

- `QuantumProgram(shots=…)` reúne `CircuitItem` y `SamplexItem`, con un solo
  número de disparos.
- Cajas anotadas (`generate_boxing_pass_manager`) → `build()` → plantilla +
  samplex.
- Las formas combinan ejes extrínsecos (barrido, aleatorizaciones) e intrínsecos
  (disparos, bits).
- Los resultados son arreglos NumPy que posprocesas tú, incluido deshacer el
  twirling con un XOR.

Para seguir por tu cuenta:

- Ejecuta el programa de la lección en local y calcula, tras el XOR, la fracción
  de disparos en `000` o `111`.
- Usa `samplex.sample(...)` para generar tres aleatorizaciones y comprueba con
  `Operator` que son equivalentes al circuito original.
- Guías originales:
  [get-started-with-executor](https://quantum.cloud.ibm.com/docs/en/guides/get-started-with-executor),
  [executor-input-output](https://quantum.cloud.ibm.com/docs/en/guides/executor-input-output),
  [executor-broadcasting](https://quantum.cloud.ibm.com/docs/en/guides/executor-broadcasting),
  [executor-options](https://quantum.cloud.ibm.com/docs/en/guides/executor-options),
  [executor-examples](https://quantum.cloud.ibm.com/docs/en/guides/executor-examples)
  y
  [migrate-from-sampler-to-executor](https://quantum.cloud.ibm.com/docs/en/guides/migrate-from-sampler-to-executor).
