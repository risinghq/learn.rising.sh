# Niveles de optimización y parámetros

El nivel de optimización controla cuánto esfuerzo invierte el transpilador. Aquí
van los cuatro niveles, los parámetros que afinan el resultado y una forma de
comparar configuraciones con datos.

Necesitas la lección anterior: las seis etapas y `generate_preset_pass_manager`.

## Los cuatro niveles

| Nivel       | Qué hace                                                                                           |
| ----------- | -------------------------------------------------------------------------------------------------- |
| 0 · ninguna | traducción + `TrivialLayout` + los SWAP necesarios, sin optimizar; para caracterizar el hardware   |
| 1 · ligera  | Trivial → VF2/Sabre · `InverseCancellation` · puertas de un qubit                                  |
| 2 · media   | `ConsolidateBlocks` + `TwoQubitPeepholeOptimization` · `CommutativeCancellation` (**por defecto**) |
| 3 · alta    | los del 2, todos en bucle hasta el mínimo · `VF2PostLayout` otra vez al final                      |

El nivel 0 sirve cuando quieres ejecutar exactamente lo que escribiste. Desde el
nivel 2 el transpilador consolida bloques de dos qubits y los re-sintetiza con
la descomposición KAK, y quita las puertas que no pueden cambiar el resultado,
como las equivalentes a la identidad o las diagonales justo antes de medir. El
nivel 3 repite la optimización hasta su mejor punto. `VF2PostLayout` mejora el
layout después del routing desde el nivel 1; el nivel 3 lo aplica una vez más al
final.

El valor por defecto no hay que creérselo: se lee en la propia función:

```python
import inspect
from qiskit.transpiler import generate_preset_pass_manager

print(inspect.signature(generate_preset_pass_manager).parameters["optimization_level"].default)
```

```text
2
```

## Los niveles en acción

Como las puertas de dos qubits son la mayor fuente de error, una buena medida de
calidad es contarlas. El circuito de prueba: una unitaria aleatoria de dos
qubits seguida de un SWAP, sobre `FakeSherbrooke`, cuya puerta de dos qubits es
la ECR.

### Antes de ejecutar, apuesta

Un SWAP cuesta tres puertas de dos qubits, y una unitaria aleatoria de dos
qubits, hasta tres. Con `optimization_level=3`, ¿cuántas `ecr` tiene el
resultado?

<details>
<summary>Resultado</summary>

3. Con los niveles 0 y 1 salen 6: la unitaria y el SWAP se traducen por
   separado, a tres cada uno. Con los niveles 2 y 3 se fusionan en un solo
   bloque de dos qubits, y cualquier unitaria de dos qubits se puede hacer con
   tres puertas de entrelazamiento como máximo. Las cifras pueden variar un poco
   entre máquinas; lo que no cambia es el límite de tres en los niveles 2 y 3.

</details>

```python
from qiskit import QuantumCircuit
from qiskit.circuit.library import UnitaryGate
from qiskit.quantum_info import random_unitary
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_ibm_runtime.fake_provider import FakeSherbrooke

UU = random_unitary(4, seed=12345)
qc = QuantumCircuit(2)
qc.append(UnitaryGate(UU), range(2))
qc.swap(0, 1)
backend = FakeSherbrooke()
for level in range(4):
    pm = generate_preset_pass_manager(level, backend=backend, seed_transpiler=12345)
    print(level, pm.run(qc).count_ops()["ecr"])
```

Subir de nivel no siempre cambia algo, pero aquí sí.

## Grado de aproximación

Se puede ir más allá. `approximation_degree` indica cuánto debe parecerse el
circuito al original: 1, el valor por defecto, es exacto; valores menores
permiten aproximar.

```python
pm = generate_preset_pass_manager(
    optimization_level=3, approximation_degree=0.99, backend=backend, seed_transpiler=12345
)
print(pm.run(qc).count_ops()["ecr"])
```

Con esta unitaria y un grado de 0,99, el nivel 3 usa solo dos ECR. La fidelidad
de esa síntesis baja a 0,992: introduces un error pequeño a cambio de una puerta
ruidosa menos, que en hardware real puede costar más. Esta técnica se usó para
aumentar el volumen cuántico de los equipos de IBM.

## Semilla y layout inicial

`seed_transpiler` fija la semilla de las partes aleatorias: misma semilla, mismo
resultado.

`initial_layout` fija qué qubits físicos usar al principio. Puede ser un objeto
`Layout` o simplemente una lista: el elemento `i` es el qubit físico del virtual
`i`. Ojo: el layout final puede ser distinto del inicial, porque el transpilador
puede permutar qubits con SWAP.

```python
pm = generate_preset_pass_manager(1, backend=backend, initial_layout=[5, 6])
isa = pm.run(qc)
print(isa.layout.initial_index_layout()[:2])
```

```text
[5, 6]
```

Para elegir buenos qubits, `plot_error_map(backend)` dibuja el chip con sus
errores; necesita seaborn (`pip install seaborn`) y, en algunos chips, Graphviz.

## Métodos de cada etapa

Los parámetros que terminan en `method` eligen qué hace cada etapa:
`layout_method`, `routing_method`, `translation_method`, `scheduling_method`,
`init_method` y `optimization_method`. Además, `unitary_synthesis_method` y
`hls_config` controlan la síntesis. Cada uno acepta el nombre de un método
instalado, propio o de un plugin.

```python
from qiskit.transpiler.preset_passmanagers.plugin import list_stage_plugins

print(list_stage_plugins("layout"))
print(list_stage_plugins("routing"))
print(list_stage_plugins("scheduling"))
```

```text
['default', 'dense', 'sabre', 'trivial']
['basic', 'default', 'lookahead', 'none', 'sabre']
['alap', 'asap', 'default']
```

## Todos los parámetros

Los parámetros se dividen en dos clases. Los que describen el objetivo:
`backend` o `target`, que ya traen todo, o bien sus piezas sueltas:
`basis_gates`, `coupling_map`, `dt`. Y los que influyen en cómo trabaja el
transpilador: los métodos de etapa, `initial_layout`, `approximation_degree`,
`seed_transpiler`, `hls_config`, `qubits_initially_zero`.

```python
generate_preset_pass_manager(
    optimization_level=1,
    backend=None,
    target=None,
    basis_gates=None,
    coupling_map=None,
    initial_layout=None,
    layout_method=None,
    routing_method=None,
    translation_method=None,
    scheduling_method=None,
    approximation_degree=1.0,
    seed_transpiler=None,
    unitary_synthesis_method="default",
    unitary_synthesis_plugin_config=None,
    hls_config=None,
    init_method=None,
    optimization_method=None,
    dt=None,
    qubits_initially_zero=True,
)
```

Si la memoria falla, la firma real se puede imprimir:

```python
parametros = inspect.signature(generate_preset_pass_manager).parameters
print([p for p in parametros if not p.startswith("_")])
```

```text
['optimization_level', 'backend', 'target', 'basis_gates', 'coupling_map', 'initial_layout', 'layout_method', 'routing_method', 'translation_method', 'scheduling_method', 'approximation_degree', 'seed_transpiler', 'unitary_synthesis_method', 'unitary_synthesis_plugin_config', 'hls_config', 'init_method', 'optimization_method', 'dt', 'qubits_initially_zero']
```

Una regla importante: lo que fijas a mano, el transpilador no lo cambia.

**Piensa.** Con esta llamada, ¿qué mapa de acoplamiento usa el transpilador?

```python
generate_preset_pass_manager(1, backend=backend, coupling_map=[[0, 1], [1, 2]])
```

<details>
<summary>Respuesta</summary>

La línea 0-1-2 que diste. Un argumento explícito como `coupling_map` sobrescribe
lo que trae el backend, y Qiskit lo avisa con un `UserWarning`: se pierden las
duraciones y los errores del backend.

</details>

## Comparar configuraciones

¿Cómo saber qué configuración es mejor? Ejecutando y comparando con el resultado
ideal. El ejemplo: el algoritmo de Grover con un oráculo que marca
$|111\rangle$, que idealmente sale con probabilidad $0{,}78$.

Transpilado para `FakeTorino`, el nivel 0 necesita una veintena de CZ y el nivel
3 una docena. La tercera versión añade desacoplamiento dinámico sobre la del
nivel 3.

```python
from qiskit.circuit.library import grover_operator, DiagonalGate, XGate
from qiskit.quantum_info import Statevector
from qiskit.transpiler import PassManager
from qiskit.transpiler.passes.scheduling import ALAPScheduleAnalysis, PadDynamicalDecoupling
from qiskit_ibm_runtime.fake_provider import FakeTorino

oracle = DiagonalGate([1] * 7 + [-1])
qc = QuantumCircuit(3)
qc.h([0, 1, 2])
qc = qc.compose(grover_operator(oracle))
ideal = Statevector.from_instruction(qc).probabilities_dict()
qc.measure_all()

backend = FakeTorino()
circuits = [
    generate_preset_pass_manager(lvl, backend=backend, seed_transpiler=0).run(qc) for lvl in [0, 3]
]
dd = PassManager(
    [
        ALAPScheduleAnalysis(target=backend.target),
        PadDynamicalDecoupling(target=backend.target, dd_sequence=[XGate(), XGate()]),
    ]
)
circuits.append(dd.run(circuits[1]))
print([c.count_ops()["cz"] for c in circuits])
```

## Fidelidad de Hellinger

Para comparar distribuciones se usa la fidelidad de Hellinger: 1 es perfecto.
Simulamos las tres versiones con el modelo de ruido del backend, 8000
repeticiones.

```python
from qiskit_aer.noise import NoiseModel
from qiskit_aer.primitives import SamplerV2
from qiskit.quantum_info import hellinger_fidelity

sampler = SamplerV2(
    seed=7, options={"backend_options": {"noise_model": NoiseModel.from_backend(backend)}}
)
result = sampler.run(circuits, shots=8000).result()
for res in result:
    probs = {k: v / 8000 for k, v in res.data.meas.get_counts().items()}
    print(f"{hellinger_fidelity(probs, ideal):.3f}")
```

El nivel 0 llega a unos 0,92 y el nivel 3 a unos 0,99: menos puertas, menos
error. Con desacoplamiento dinámico queda parecido: en este simulador no mejora,
porque su modelo de ruido no incluye los efectos que el desacoplamiento corrige,
como la diafonía entre qubits. En hardware real suele ayudar.

La moraleja: una misma configuración puede ayudar a un circuito y perjudicar a
otro. Revisa siempre los circuitos transpilados antes de gastar tiempo de
hardware.

**Piensa.** Aproximar la síntesis quita una ECR, pero la fidelidad de la
síntesis baja a $0{,}992$. ¿Cuándo conviene?

<details>
<summary>Respuesta</summary>

Cuando el error de una ECR en el hardware supera al error de aproximación: si
quitar una puerta ruidosa ahorra más error del que introduce la aproximación, el
resultado neto mejora. En un simulador ideal no tiene sentido aproximar: no hay
ruido que ahorrar.

</details>

## Tu turno

Tres ejercicios: contar las ECR de la unitaria con SWAP en cada nivel, usar el
grado de aproximación para quitar una ECR de más, y medir cuánta fidelidad gana
cada nivel en el algoritmo de Grover simulado con ruido.

```sh
rising pull qiskit/4.7
cd 4.7-ecr-por-nivel
rising watch
```

Los otros dos son `qiskit/4.8` y `qiskit/4.9`.

## Para pensar

- Hoy el nivel 3 fue el mejor en las ECR, pero no siempre lo es. ¿Cómo
  decidirías qué nivel usar en tu proyecto Ising?
- `approximation_degree` cambia exactitud por menos puertas. ¿En qué condiciones
  del hardware aceptarías un 1 % de error de síntesis?

## Resumen

- Nivel 0: caracterizar hardware; 1: ligero; 2: medio, el valor por defecto; 3:
  los mismos pases iterados hasta el mínimo.
- `approximation_degree` menor que 1 da menos CNOT a cambio de exactitud.
- `seed_transpiler` reproduce resultados; `initial_layout` fija los físicos de
  partida; los `*_method` eligen el algoritmo de cada etapa.
- Para comparar ajustes, simula con ruido y mide la fidelidad de Hellinger
  frente a la distribución ideal.

Para seguir por tu cuenta:

- Mide el tiempo que tarda `pm.run(qc)` en cada nivel para un
  `efficient_su2(50)`.
- Guías originales:
  [defaults and configuration options](https://quantum.cloud.ibm.com/docs/en/guides/defaults-and-configuration-options)
  ·
  [set the optimization level](https://quantum.cloud.ibm.com/docs/en/guides/set-optimization)
  ·
  [common parameters](https://quantum.cloud.ibm.com/docs/en/guides/common-parameters)
  ·
  [compare transpiler settings](https://quantum.cloud.ibm.com/docs/en/guides/compare-transpiler-settings).
