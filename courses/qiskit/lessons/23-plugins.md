# Plugins y transpilación con IA

Qiskit permite que paquetes de terceros añadan funciones al transpilador
mediante plugins. Aquí van los tres tipos, cómo listarlos, usarlos y crearlos, y
los pases de routing y síntesis con inteligencia artificial.

Necesitas las lecciones anteriores de esta unidad.

## Tres tipos de plugins

| Tipo                   | Entrada → salida                              |
| ---------------------- | --------------------------------------------- |
| Etapa                  | reemplaza una de las 6 etapas                 |
| Síntesis unitaria      | matriz → circuito                             |
| Síntesis de alto nivel | objeto (Clifford, función lineal…) → circuito |

El primero se elige con los argumentos que terminan en `method`; el segundo, con
`unitary_synthesis_method`, y el tercero con `hls_config`.

También hay plugins de terceros, que se instalan con `pip`. Antes de instalar
uno, comprueba que sea compatible con tu versión de Qiskit: algunos se han
quedado en versiones antiguas.

## Ver qué plugins hay

Para cada tipo hay una función que lista lo instalado:

```python
from qiskit.transpiler.passes.synthesis import (
    unitary_synthesis_plugin_names,
    high_level_synthesis_plugin_names,
)
from qiskit.transpiler.preset_passmanagers.plugin import list_stage_plugins

print(unitary_synthesis_plugin_names())
print(high_level_synthesis_plugin_names("clifford"))
print(list_stage_plugins("routing"))
```

```text
['aqc', 'clifford', 'default', 'gridsynth', 'sk']
['ag', 'bm', 'default', 'greedy', 'layers', 'lnn']
['basic', 'default', 'lookahead', 'none', 'sabre']
```

Entre las unitarias aparecen `aqc`, `clifford`, `gridsynth` y `sk`, el algoritmo
de Solovay Kitaev. Para Clifford hay seis métodos contando `default`.

## Usar un plugin

Para usar un plugin de etapa, pasa su nombre en el argumento de esa etapa
terminado en `method`: aquí, `routing_method="lookahead"`. Para síntesis
unitaria, `unitary_synthesis_method`, y sus opciones en un diccionario libre,
`unitary_synthesis_plugin_config`. Para alto nivel, crea un `HLSConfig` con una
lista de métodos por tipo de objeto: se prueban en orden hasta que uno funciona.

```python
from qiskit.transpiler import generate_preset_pass_manager
from qiskit.transpiler.passes import HLSConfig
from qiskit_ibm_runtime.fake_provider import FakeSherbrooke

backend = FakeSherbrooke()
pm1 = generate_preset_pass_manager(3, backend=backend, routing_method="lookahead")
pm2 = generate_preset_pass_manager(
    3,
    backend=backend,
    unitary_synthesis_method="sk",
    unitary_synthesis_plugin_config=dict(basis_gates=["cz", "id", "rz", "sx", "x"]),
)
hls_config = HLSConfig(clifford=["layers"], linear_function=["pmh"])
pm3 = generate_preset_pass_manager(3, backend=backend, hls_config=hls_config)
```

## Crear un plugin

Crear un plugin es una gran forma de compartir tu trabajo. Son dos pasos.
Primero, una subclase de la clase abstracta adecuada: `PassManagerStagePlugin`,
`UnitarySynthesisPlugin` o `HighLevelSynthesisPlugin`. Este plugin de layout
implementa `pass_manager`: ejecuta `VF2Layout` con más intentos cuanto mayor el
nivel de optimización, y luego incrusta el layout en el dispositivo:

```python
from qiskit.transpiler import PassManager
from qiskit.transpiler.passes import VF2Layout
from qiskit.transpiler.preset_passmanagers import common
from qiskit.transpiler.preset_passmanagers.plugin import PassManagerStagePlugin


class MyLayoutPlugin(PassManagerStagePlugin):
    def pass_manager(self, pass_manager_config, optimization_level=None):
        layout_pm = PassManager(
            [
                VF2Layout(
                    coupling_map=pass_manager_config.coupling_map,
                    max_trials=optimization_level * 10 + 1,
                    target=pass_manager_config.target,
                )
            ]
        )
        layout_pm += common.generate_embed_passmanager(pass_manager_config.coupling_map)
        return layout_pm
```

Segundo, exponerlo como entry point en los metadatos del paquete, por ejemplo en
`pyproject.toml`:

```toml
[project.entry-points."qiskit.transpiler.layout"]
"my_layout" = "my_qiskit_plugin:MyLayoutPlugin"
```

Cada plugin necesita un nombre único; los que usa Qiskit, como `default` o `sk`,
están reservados.

## Plugins de síntesis

Los otros dos tipos siguen el mismo esquema. Un `UnitarySynthesisPlugin`
implementa `run`, que recibe una matriz de NumPy y devuelve un `DAGCircuit`, y
declara qué admite con propiedades como `supports_basis_gates` o
`supports_coupling_map`.

Un `HighLevelSynthesisPlugin` implementa `run`, que recibe el objeto, por
ejemplo un `Clifford`, y devuelve un `QuantumCircuit`; o `None` si no puede
sintetizarlo, y entonces se prueba el siguiente método.

```python
from qiskit.synthesis import synth_clifford_bm
from qiskit.transpiler.passes.synthesis.plugin import HighLevelSynthesisPlugin


class MyCliffordSynthesisPlugin(HighLevelSynthesisPlugin):
    def run(self, high_level_object, coupling_map=None, target=None, qubits=None, **options):
        if high_level_object.num_qubits <= 3:
            return synth_clifford_bm(high_level_object)
        return None
```

Los entry points son `qiskit.unitary_synthesis` y `qiskit.synthesis`; en este
último, el nombre lleva el tipo de objeto, punto, el nombre del plugin:

```toml
[project.entry-points."qiskit.synthesis"]
"clifford.my_clifford_synthesis" = "my_qiskit_plugin:MyCliffordSynthesisPlugin"
```

### Antes de ejecutar, apuesta

Pasamos ese plugin a un `HLSConfig` seguido de `greedy`, un método que ya trae
Qiskit: se prueban en orden, y el primero que devuelve un circuito gana. Con un
Clifford de 5 qubits, ¿quién lo sintetiza?

<details>
<summary>Resultado</summary>

`greedy`. Mi plugin solo admite hasta 3 qubits y devuelve `None`, que no es un
error: es la señal de pasar al siguiente método.

</details>

```python
from qiskit import QuantumCircuit
from qiskit.quantum_info import random_clifford
from qiskit.transpiler import PassManager
from qiskit.transpiler.passes import HLSConfig, HighLevelSynthesis


def sin_sintetizar(n, metodos):
    qc = QuantumCircuit(n)
    qc.append(random_clifford(n, seed=1), range(n))
    out = PassManager([HighLevelSynthesis(hls_config=HLSConfig(clifford=metodos))]).run(qc)
    return "clifford" in out.count_ops()


solo = [(MyCliffordSynthesisPlugin(), {})]
con_respaldo = [(MyCliffordSynthesisPlugin(), {}), "greedy"]
for n in (3, 5):
    print(n, sin_sintetizar(n, solo), sin_sintetizar(n, con_respaldo))
```

```text
3 False False
5 True False
```

Con mi plugin solo, el de 3 qubits se sintetiza, pero el de 5 queda como un
`clifford` sin tocar. Con `greedy` detrás, se sintetizan los dos.

**Piensa.** Tu algoritmo recibe un operador de Clifford y devuelve un circuito
corto. ¿Qué tipo de plugin escribes?

<details>
<summary>Respuesta</summary>

De síntesis de alto nivel: los Clifford son objetos de alto nivel, y tu plugin
se registra como `clifford.<nombre>` en `qiskit.synthesis`. Un plugin de etapa
reemplaza una etapa entera, y la síntesis unitaria recibe una matriz, no un
`Clifford`.

</details>

## Pases con inteligencia artificial

Los pases de transpilación con inteligencia artificial sustituyen a pases
tradicionales y suelen dar mejores resultados, con menos profundidad y menos
CNOT, siendo mucho más rápidos que métodos exactos como los resolvedores de
satisfacibilidad. Vienen en el paquete `qiskit-ibm-transpiler`, que no funciona
en el entorno de este curso: exige una versión de Qiskit y de Python que él
soporte y, para el modo local, el extra `ai-local-mode`. En un entorno propio
que cumpla sus requisitos:

```sh
pip install "qiskit-ibm-transpiler[ai-local-mode]"
```

| Pase                        | Qué hace                                                        |
| --------------------------- | --------------------------------------------------------------- |
| `AIRouting`                 | layout + routing · `layout_mode`: `keep`, `improve`, `optimize` |
| `AICliffordSynthesis`       | bloques H, S, CX · hasta 9 qubits                               |
| `AILinearFunctionSynthesis` | bloques CX y SWAP · hasta 9 qubits                              |
| `AIPermutationSynthesis`    | bloques SWAP · 27, 33 o 65 qubits                               |
| `AIPauliNetworkSynthesis`   | H, S, SX, CX, rotaciones · hasta 6 qubits                       |

`AIRouting` hace layout y routing a la vez. Su `layout_mode` puede ser `keep`,
que respeta el layout anterior; `improve`, que lo usa como punto de partida; u
`optimize`, el valor por defecto, que lo ignora.

La forma típica: primero `AIRouting`, luego un pase de recolección, que junta
bloques del tipo adecuado y de tamaño admitido, y después el de síntesis, que
los re-sintetiza. Por defecto solo reemplaza un bloque si el nuevo tiene menos
CNOT. La síntesis necesita que el bloque esté sobre un subgrafo conexo del mapa
de acoplamiento; si no, avisa y lo deja igual. También existe
`generate_ai_pass_manager`, que combina los pases heurísticos de Qiskit con los
de IA, con un nivel para cada parte.

Este código necesita ese paquete y ese entorno:

```python no-run
from qiskit_ibm_transpiler.ai.routing import AIRouting
from qiskit_ibm_transpiler.ai.collection import CollectLinearFunctions
from qiskit_ibm_transpiler.ai.synthesis import AILinearFunctionSynthesis
from qiskit_ibm_transpiler import generate_ai_pass_manager

ai_pm = PassManager(
    [
        AIRouting(backend=backend, optimization_level=3, layout_mode="optimize", local_mode=True),
        CollectLinearFunctions(),
        AILinearFunctionSynthesis(backend=backend, local_mode=True),
    ]
)
hybrid = generate_ai_pass_manager(
    coupling_map=backend.coupling_map,
    ai_optimization_level=3,
    optimization_level=3,
    ai_layout_mode="optimize",
)
```

Los pases usan varios hilos: se ajusta con `max_threads` o la variable
`AI_TRANSPILER_MAX_THREADS`.

**Piensa.** Tu circuito debe ejecutarse sí o sí en los qubits físicos 10 a 15,
que ya fijaste. ¿Qué `layout_mode` usas en `AIRouting`?

<details>
<summary>Respuesta</summary>

`keep`: respeta el layout dado. Suele dar peores resultados porque tiene menos
libertad, pero es lo que necesitas. `improve` puede mover los qubits y
`optimize` ignora tu layout.

</details>

## Tu proyecto: transpilar la cadena

Con esto termina la transpilación, y el hito tres de tu proyecto. Ya tienes el
circuito de varios pasos de Trotter de la cadena de espines: transpílalo para
`FakeFez`, compara los cuatro niveles de optimización y mide cuánta profundidad
añade cada paso. Esa profundidad decidirá cuántos pasos caben cuando ejecutes en
hardware real.

```python
from qiskit_ibm_runtime.fake_provider import FakeFez


def cadena(n, J, h, dt, pasos):
    qc = QuantumCircuit(n)
    for _ in range(pasos):
        for i in range(n - 1):
            qc.rzz(2 * J * dt, i, i + 1)
        for i in range(n):
            qc.rx(2 * h * dt, i)
    return qc


backend = FakeFez()
qc = cadena(6, 1.0, 0.5, 0.1, 3)
for nivel in range(4):
    pm = generate_preset_pass_manager(nivel, backend=backend, seed_transpiler=1)
    print(nivel, pm.run(qc).depth())
```

Verás algo como 126, 95, 75 y 74: los dos últimos niveles apenas se diferencian
en esta cadena, y pueden dar una capa más o menos según la máquina.

## Tu turno

Tres ejercicios: escribir las tres llamadas que listan los métodos que Qiskit ya
trae para Clifford, unitarias y routing; cambiar el método de routing de una
cuadrícula para quitar CNOT; y escribir tu propio plugin de síntesis de
Clifford, que se rinde con más de tres qubits y deja pasar al siguiente método.

```sh
rising pull qiskit/4.19
cd 4.19-listar-metodos
rising watch
```

Los otros dos son `qiskit/4.20` y `qiskit/4.21`. Y los tres del hito:
`qiskit/4.22`, `qiskit/4.23` y `qiskit/4.24`.

## Para pensar

- ¿Qué ventaja tiene publicar un plugin frente a pasar tu pase suelto a cada
  colega? ¿Y qué cuesta mantenerlo?
- Los pases de IA reducen CNOT, pero son una caja negra. ¿En qué casos los
  usarías en tu proyecto Ising, y qué comprobarías antes de fiarte?

## Resumen

- Hay plugins de etapa, de síntesis unitaria y de síntesis de alto nivel.
- Se usan con los argumentos `*_method` y `hls_config`.
- Se crean con una subclase y un entry point en `pyproject.toml`.
- Los pases de IA mejoran routing y síntesis: `AIRouting`, `AI*Synthesis`,
  `Collect*`, `generate_ai_pass_manager`.
- Solo queda el repaso de la unidad; la siguiente trata del ruido.

Para seguir por tu cuenta:

- Transpila un `efficient_su2(20)` para `FakeSherbrooke` con `routing_method`
  `sabre`, `lookahead` y `basic`, y compara los SWAP.
- En un entorno separado, con una versión de Qiskit que el paquete soporte,
  instala `qiskit-ibm-transpiler[ai-local-mode]` y compara
  `generate_ai_pass_manager` frente al nivel 3 sobre `FakeFez`.
- Guías originales:
  [transpiler plugins](https://quantum.cloud.ibm.com/docs/en/guides/transpiler-plugins)
  ·
  [create a transpiler plugin](https://quantum.cloud.ibm.com/docs/en/guides/create-transpiler-plugin)
  ·
  [AI transpiler passes](https://quantum.cloud.ibm.com/docs/en/guides/ai-transpiler-passes).
