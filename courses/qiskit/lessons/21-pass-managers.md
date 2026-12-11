# Pass managers y desacoplamiento dinámico

No tienes por qué usar el pass manager de serie: puedes armar el tuyo con los
pases de `qiskit.transpiler.passes`, organizarlo por etapas o cambiar etapas de
uno prediseñado. Y un ejemplo avanzado: un pass manager que añade
desacoplamiento dinámico.

Necesitas las lecciones anteriores de esta unidad.

## Un pass manager propio

El módulo `qiskit.transpiler.passes` tiene muchísimos pases para armar tu propio
pass manager. Basta con pasarle una lista a `PassManager`.

Este junta las puertas de dos qubits seguidas en bloques (`Collect2qBlocks`),
consolida cada bloque en una sola unitaria (`ConsolidateBlocks`) y la sintetiza
en `rx`, `ry` y `rxx` (`UnitarySynthesis`), las puertas de un computador de
iones atrapados:

```python
from qiskit import QuantumCircuit
from qiskit.transpiler import PassManager
from qiskit.transpiler.passes import Collect2qBlocks, ConsolidateBlocks, UnitarySynthesis

basis_gates = ["rx", "ry", "rxx"]
translate = PassManager(
    [
        Collect2qBlocks(),
        ConsolidateBlocks(basis_gates=basis_gates),
        UnitarySynthesis(basis_gates),
    ]
)
circuit = QuantumCircuit(2)
circuit.h(0)
circuit.cx(0, 1)
circuit.cx(1, 0)
print(sorted(translate.run(circuit).count_ops()))
```

```text
['rx', 'rxx', 'ry']
```

Las dos `cx` se consolidan y re-sintetizan en la base de iones.

## Un pass manager por etapas

Un `StagedPassManager` está un nivel más arriba: en vez de pases, contiene pass
managers, uno por etapa. Aquí declaramos dos, `init` y `translation`:

```python
from qiskit.transpiler import StagedPassManager
from qiskit.transpiler.passes import Unroll3qOrMore

init = PassManager([UnitarySynthesis(basis_gates, min_qubits=3), Unroll3qOrMore()])
staged_pm = StagedPassManager(stages=["init", "translation"], init=init, translation=translate)
```

`init` sintetiza las unitarias de tres o más qubits y desarma las puertas
grandes; `translation` es el pass manager de antes. No hay límite al número de
etapas.

## Modificar un pass manager prediseñado

Otra forma muy útil: partir de uno prediseñado y cambiar algunas etapas. Cada
una de las seis etapas tiene además una etapa previa, `pre_*`, y otra posterior,
`post_*`, vacías por defecto.

### Antes de ejecutar, apuesta

¿Cuántas etapas verá el pass manager en total, contando las `pre_` y las
`post_`?

<details>
<summary>Resultado</summary>

18: seis etapas, cada una con su `pre_` y su `post_`.

</details>

```python
import numpy as np
from qiskit.circuit.library import HGate, RXGate, PhaseGate, TGate, TdgGate
from qiskit.transpiler import generate_preset_pass_manager
from qiskit.transpiler.passes import InverseCancellation
from qiskit_ibm_runtime.fake_provider import FakeSherbrooke

pass_manager = generate_preset_pass_manager(3, FakeSherbrooke())
pass_manager.pre_layout = PassManager(
    [
        InverseCancellation(
            [
                HGate(),
                (RXGate(np.pi / 4), RXGate(-np.pi / 4)),
                (PhaseGate(np.pi / 4), PhaseGate(-np.pi / 4)),
                (TGate(), TdgGate()),
            ]
        )
    ]
)
print(len(pass_manager.expanded_stages))
```

```text
18
```

Aquí añadimos una etapa `pre_layout` con `InverseCancellation`, que elimina
pares de puertas inversas, como `t` seguida de `t`†, antes de elegir el layout.
Las funciones generadoras de etapas, como `generate_embed_passmanager`, ayudan a
construir etapas comunes.

**Piensa.** Quieres un pase que se ejecute justo después de calcular los tiempos
de cada puerta. ¿Qué atributo asignas: `pre_scheduling`, `post_scheduling`,
`post_init` o `pre_init`?

<details>
<summary>Respuesta</summary>

`post_scheduling`: corre tras la etapa de scheduling, cuando ya existen las
esperas. `pre_scheduling` va antes de calcular los tiempos, y las de `init` van
mucho antes.

</details>

## Desacoplamiento dinámico

El desacoplamiento dinámico es una técnica de supresión de errores. Mientras un
qubit espera ocioso, el entorno lo va desfasando. Si le aplicamos una secuencia
de pulsos que en total es la identidad, por ejemplo X, Y, X, Y, lo volteamos
sobre la esfera de Bloch y el efecto del ruido se cancela, como los pulsos de
reenfoque en resonancia magnética nuclear.

$$XYXY = \mathbb{1} \quad (\text{salvo fase})$$

Funciona mejor cuando hay mucho tiempo ocioso: qubits esperando mientras otros
trabajan.

## El pass manager de DD

Paso a paso:

1. Primero transpilamos el circuito al backend: el desacoplamiento se añade
   después de transpilar y programar los tiempos.
2. La puerta `y` no es base de Sherbrooke, así que hay que añadirla al `Target`
   con la duración y el error de la `x`, que son iguales.
3. Luego, un `PassManager` con dos pases: `ALAPScheduleAnalysis`, que calcula
   cuándo empieza cada instrucción, y `PadDynamicalDecoupling`, que llena las
   esperas con la secuencia.
4. Por último, `BasisTranslator` convierte las `y` en puertas base. El circuito
   queda listo, con instrucciones `delay` explícitas.

```python
from qiskit.circuit.library import XGate, YGate, efficient_su2
from qiskit.transpiler import InstructionProperties
from qiskit.transpiler.passes import BasisTranslator
from qiskit.transpiler.passes.scheduling import ALAPScheduleAnalysis, PadDynamicalDecoupling
from qiskit.circuit.equivalence_library import SessionEquivalenceLibrary as sel

target = FakeSherbrooke().target
basis_gates = list(target.operation_names)
qc = efficient_su2(12, entanglement="circular", reps=1)
qc_t = generate_preset_pass_manager(1, target=target, seed_transpiler=12345).run(qc)
qc_t.assign_parameters(
    np.random.default_rng(1234).uniform(-np.pi, np.pi, qc_t.num_parameters), inplace=True
)

target.add_instruction(
    YGate(),
    {
        (q,): InstructionProperties(
            duration=target["x"][(q,)].duration, error=target["x"][(q,)].error
        )
        for q in range(target.num_qubits)
    },
)

dd_pm = PassManager(
    [
        ALAPScheduleAnalysis(target=target),
        PadDynamicalDecoupling(target=target, dd_sequence=[XGate(), YGate(), XGate(), YGate()]),
    ]
)
qc_dd = BasisTranslator(sel, basis_gates)(dd_pm.run(qc_t))
print("delay" in qc_dd.count_ops(), "y" in qc_dd.count_ops())
```

```text
True False
```

**Piensa.** Aplicas `PadDynamicalDecoupling` a un circuito abstracto, antes de
transpilar. ¿Qué problema hay?

<details>
<summary>Respuesta</summary>

Que aún no se sabe cuánto esperará cada qubit: las esperas dependen del layout,
del routing y de la duración real de cada puerta. Por eso el DD va al final.

</details>

## Tu turno

Tres ejercicios: armar el pass manager que traduce a las puertas de un
computador de iones atrapados, cambiar el pase de cancelación de la etapa
`pre_layout` de uno prediseñado, y construir el pass manager de desacoplamiento
dinámico sobre un circuito ya programado.

```sh
rising pull qiskit/4.13
cd 4.13-traducir-iones
rising watch
```

Los otros dos son `qiskit/4.14` y `qiskit/4.15`.

## Para pensar

- `PadDynamicalDecoupling` necesita las duraciones de las puertas. ¿Qué
  información del `Target` le haría falta a un chip inventado para poder usarlo?
- En tu cadena Ising, los qubits de los extremos esperan mientras los del centro
  trabajan. ¿En qué etapa del pass manager pondrías un pase para aprovechar eso,
  y por qué ahí?

## Resumen

- Un `PassManager` es una lista de pases.
- Un `StagedPassManager` organiza pass managers por etapas.
- Puedes sustituir cualquier etapa de uno prediseñado, incluidas las `pre_` y
  `post_`.
- El desacoplamiento dinámico se añade al final: análisis de tiempos y relleno.

Para seguir por tu cuenta:

- Dibuja `qc_dd` con `timeline_drawer`, pasando `idle_wires=False` y el
  `target`, y busca las secuencias XYXY.
- Prueba la secuencia `[XGate(), XGate()]` y compara cuántas puertas añade
  frente a XYXY.
- Guías originales:
  [transpile with pass managers](https://quantum.cloud.ibm.com/docs/en/guides/transpile-with-pass-managers)
  ·
  [dynamical decoupling pass manager](https://quantum.cloud.ibm.com/docs/en/guides/dynamical-decoupling-pass-manager).
