# Las seis etapas del transpilador

El pass manager prediseñado encadena seis etapas: `init`, `layout`, `routing`,
`translation`, `optimization` y `scheduling`. Aquí va qué pases usa cada una y
qué efecto tiene sobre el circuito.

Necesitas haber leído la lección anterior: qué es un circuito ISA y cómo se
transpila con `generate_preset_pass_manager`.

## Init

La primera etapa traduce las puertas de tres o más qubits a puertas de uno y
dos, porque casi todos los algoritmos de layout y routing solo saben trabajar
con esas. Desde el nivel 1 también hace limpieza inicial: cancela pares de
puertas inversas y quita cables ociosos dentro del control de flujo. Desde el
nivel 2 además quita lo que no puede cambiar el resultado (permutaciones,
equivalentes a la identidad, puertas diagonales antes de medir) y consolida
bloques de dos qubits. Es el lugar natural para añadir tus propias
optimizaciones iniciales.

## Layout: virtuales y físicos

Los qubits de tu circuito son virtuales: entidades abstractas. Para ejecutar,
cada uno se asigna a un qubit físico del chip, uno a uno. Esa asignación es el
layout.

Elegirlo bien es crucial: un buen layout evita SWAP y usa los qubits mejor
calibrados. Si tu circuito tiene un qubit central que interactúa con otros tres,
conviene ponerlo en un físico con tres vecinos.

### Muévelo

El chip de juguete en forma de T tiene cinco qubits: el físico 1 tiene tres
vecinos y el 4 solo tiene uno. El circuito es una estrella: el qubit virtual `a`
hace una `cx` con cada uno de los otros tres. Elige un qubit físico para `a`;
los demás virtuales van a los físicos libres más cercanos.

En código, esa asignación se fija con el argumento `initial_layout` de
`generate_preset_pass_manager`: una lista cuyo elemento `i` es el qubit físico
del virtual `i`.

```figure
18-etapas
```

Los pass managers prediseñados prueban varias estrategias de layout. Primero
buscan un layout perfecto, que no necesite ningún SWAP:

| Pase            | Idea                                  | Cuándo                              |
| --------------- | ------------------------------------- | ----------------------------------- |
| `TrivialLayout` | virtual $i$ → físico $i$              | primer intento de los niveles 0 y 1 |
| `VF2Layout`     | isomorfismo de subgrafos (sin SWAP)   | busca el layout perfecto            |
| `SabreLayout`   | layout aleatorio + iterar `SabreSwap` | si no hay layout perfecto           |

Otra estrategia, `DenseLayout`, que elige el subgrafo más conectado del chip, no
forma parte de los preset: hay que pedirla con `layout_method="dense"`.

## Routing

Si dos qubits que deben interactuar no son vecinos, hay que mover sus estados
con puertas SWAP hasta que lo sean. Cada SWAP es caro y ruidoso. En el chip en
T, una `cx` entre el 0 y el 4 se consigue con `swap(4, 3)` y `swap(3, 1)`, que
llevan el estado del 4 hasta el 1, vecino del 0.

Encontrar el mínimo número de SWAP es un problema NP difícil: imposible de
resolver exactamente salvo en casos pequeños. Qiskit usa `SabreSwap`, una
heurística estocástica: da buenas soluciones, no necesariamente óptimas, y puede
dar resultados distintos en cada ejecución. Por eso es habitual transpilar
varias veces y quedarse con el mejor circuito.

Por eficiencia, layout y routing se calculan juntos por defecto, aunque son
lógicamente distintos.

## Translation

Escribes con las puertas que quieras, pero el chip solo sabe hacer unas pocas:
su conjunto de puertas base. Esta etapa traduce todo a ellas, lo que casi
siempre alarga el circuito.

Dos casos ilustran el costo. Un SWAP, si no es nativo, cuesta tres CNOT. Y una
Toffoli, de tres qubits, cuesta seis CNOT y varias puertas de un qubit:

```python
from qiskit import QuantumCircuit

qc = QuantumCircuit(3)
qc.ccx(0, 1, 2)
print(qc.decompose().count_ops())
```

```text
OrderedDict({'cx': 6, 't': 4, 'tdg': 3, 'h': 2})
```

Un algoritmo con muchas Toffoli termina en un circuito profundo, muy afectado
por el ruido.

**Calcula.** El routing insertó 4 SWAP en tu circuito, y el chip no tiene SWAP
nativo. ¿Cuántas puertas de dos qubits añaden?

<details>
<summary>Respuesta</summary>

12. Cada SWAP son 3 CNOT, así que $4 \times 3 = 12$. Por eso minimizar SWAP es
    una de las metas principales del transpilador.

</details>

## Optimization

La etapa de optimización pelea contra la profundidad que añadieron el layout, el
routing y la traducción, combinando o eliminando puertas. A veces el circuito
final es incluso más corto que el original. Los pases cambian con el nivel:

| Nivel | Pases de optimización                                                                                                                    |
| ----- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| 0     | ninguno                                                                                                                                  |
| 1     | en bucle: `Optimize1qGatesDecomposition` e `InverseCancellation`                                                                         |
| 2     | `TwoQubitPeepholeOptimization` una vez; en bucle: `RemoveIdentityEquivalent`, `Optimize1qGatesDecomposition` y `CommutativeCancellation` |
| 3     | en bucle: todos los del nivel 2, también el peephole; al final, `VF2PostLayout`                                                          |

Los bucles de los niveles 1 y 2 repiten mientras el tamaño o la profundidad
sigan bajando; el nivel 3 además se queda con el mejor punto que haya visto.
Dentro del bucle se comprueba que todo siga en las puertas base.
`VF2PostLayout`, que busca un layout con menos error, ya se aplica desde el
nivel 1 al terminar el routing; el nivel 3 lo repite después de optimizar.

### Antes de ejecutar, apuesta

Un estado GHZ de 15 qubits, con la CNOT siempre desde el qubit 0, sobre un chip
donde los qubits están en línea: cada uno solo ve a sus dos vecinos. El circuito
original tiene 14 CNOT, y el qubit 0 tiene que interactuar con todos. Con el
nivel 0, ¿cuántas CNOT tendrá el resultado?

<details>
<summary>Resultado</summary>

Un número bastante más alto que las que escribiste: ronda 62. Con el nivel 1
sale algo cerca de 50, y con los niveles 2 y 3 suele quedar en unas 26.

</details>

```python
from qiskit.providers.fake_provider import GenericBackendV2
from qiskit.transpiler import CouplingMap, generate_preset_pass_manager

backend = GenericBackendV2(15, coupling_map=CouplingMap.from_line(15), seed=1)
ghz = QuantumCircuit(15)
ghz.h(0)
ghz.cx(0, range(1, 15))
for level in range(4):
    pm = generate_preset_pass_manager(level, backend=backend, seed_transpiler=1234)
    print(level, pm.run(ghz).count_ops()["cx"])
```

Como el routing es estocástico, estos números cambian con la semilla, y aun con
semilla fija pueden variar un poco de un ordenador a otro: las heurísticas no
tienen por qué dar el mismo circuito en todas partes. Lo que importa es la
diferencia entre niveles.

Las tablas de esta página no son decorativas: las etapas se pueden inspeccionar.
Cada una es un `PassManager` que a su vez contiene controladores con condiciones
y bucles, así que hace falta recorrerlos para leer los pases:

```python
def pases(controlador):
    lista = []
    for pase in controlador.passes:
        lista.extend(pases(pase) if hasattr(pase, "passes") else [pase.name()])
    return lista


for level in range(4):
    pm = generate_preset_pass_manager(level, backend=backend, seed_transpiler=1234)
    for stage in ("init", "optimization"):
        pm_stage = getattr(pm, stage)
        nombres = pases(pm_stage.to_flow_controller()) if pm_stage else []
        print(level, stage, sorted(set(nombres)))
```

```text
0 init ['BasisTranslator', 'HighLevelSynthesis', 'UnitarySynthesis']
0 optimization []
1 init ['BasisTranslator', 'ContractIdleWiresInControlFlow', 'HighLevelSynthesis', 'InverseCancellation', 'UnitarySynthesis']
1 optimization ['BasisTranslator', 'ContractIdleWiresInControlFlow', 'Depth', 'FixedPoint', 'GatesInBasis', 'HighLevelSynthesis', 'InverseCancellation', 'Optimize1qGatesDecomposition', 'Size', 'UnitarySynthesis']
2 init ['BasisTranslator', 'CommutativeCancellation', 'ConsolidateBlocks', 'ContractIdleWiresInControlFlow', 'ElidePermutations', 'HighLevelSynthesis', 'InverseCancellation', 'RemoveDiagonalGatesBeforeMeasure', 'RemoveIdentityEquivalent', 'Split2QUnitaries', 'UnitarySynthesis']
2 optimization ['BasisTranslator', 'CommutativeCancellation', 'ContractIdleWiresInControlFlow', 'Depth', 'FixedPoint', 'GatesInBasis', 'HighLevelSynthesis', 'Optimize1qGatesDecomposition', 'RemoveIdentityEquivalent', 'Size', 'TwoQubitPeepholeOptimization', 'UnitarySynthesis']
3 init ['BasisTranslator', 'CommutativeCancellation', 'ConsolidateBlocks', 'ContractIdleWiresInControlFlow', 'ElidePermutations', 'HighLevelSynthesis', 'InverseCancellation', 'RemoveDiagonalGatesBeforeMeasure', 'RemoveIdentityEquivalent', 'Split2QUnitaries', 'UnitarySynthesis']
3 optimization ['ApplyLayout', 'BasisTranslator', 'CommutativeCancellation', 'ContractIdleWiresInControlFlow', 'Depth', 'GatesInBasis', 'HighLevelSynthesis', 'MinimumPoint', 'Optimize1qGatesDecomposition', 'RemoveIdentityEquivalent', 'Size', 'TwoQubitPeepholeOptimization', 'UnitarySynthesis', 'VF2PostLayout']
```

## Scheduling

La última etapa solo se ejecuta si la pides, con `scheduling_method`: `asap` (as
soon as possible) o `alap` (as late as possible).

Contabiliza los tiempos muertos: inserta instrucciones `Delay` donde un qubit
espera sin hacer nada. Así se sabe cuánto durará el circuito en el backend.

Funciona en dos partes: un pase de análisis, que anota cuándo empieza cada
instrucción (`ALAPScheduleAnalysis`), y un pase de relleno, que inserta los
retrasos (`PadDelay`) o, en lugar de esperas vacías, secuencias de
desacoplamiento dinámico (`PadDynamicalDecoupling`).

```python
ghz = QuantumCircuit(5)
ghz.h(0)
ghz.cx(0, range(1, 5))
pm = generate_preset_pass_manager(
    optimization_level=3,
    backend=GenericBackendV2(5, seed=1),
    scheduling_method="asap",
    seed_transpiler=1234,
)
print(pm.run(ghz).count_ops())
```

```text
OrderedDict({'delay': 7, 'cx': 4, 'rz': 2, 'sx': 1})
```

Las instrucciones `delay` son los tiempos de espera insertados.

**Piensa.** Transpilas el mismo circuito dos veces, sin fijar semilla, y
obtienes profundidades distintas. ¿Por qué?

<details>
<summary>Respuesta</summary>

Porque `SabreLayout` y `SabreSwap` usan aleatoriedad. La traducción a puertas
base es determinista; la variación viene del layout y el routing. Fija
`seed_transpiler` para reproducir un resultado.

</details>

## Tu turno

Tres ejercicios: contar las CNOT del GHZ en línea para cada nivel, elegir el
layout inicial del chip en T para que la estrella no necesite ningún SWAP, y
quedarte con el mejor resultado de transpilar varias veces con distintas
semillas.

```sh
rising pull qiskit/4.4
cd 4.4-cx-ghz-linea
rising watch
```

Los otros dos son `qiskit/4.5` y `qiskit/4.6`.

## Para pensar

- Probaste varias semillas. ¿Cuántas te parece que merece la pena probar antes
  de dejar de buscar, y por qué?
- Tu cadena Ising tiene vecinos en línea, y el chip también. ¿Qué layout esperas
  que encuentre el transpilador, y cuántos SWAP crees que necesitará?

## Resumen

- `init` baja las puertas de tres o más qubits a una y dos, y limpia lo que no
  puede cambiar el resultado.
- `layout` elige qubits físicos: `TrivialLayout`, `VF2Layout` y `SabreLayout`.
- `routing` inserta SWAP con `SabreSwap`, una heurística estocástica; cada SWAP
  cuesta 3 CNOT.
- `translation` baja a puertas base y `optimization` recupera lo perdido, más
  cuanto mayor el nivel.
- `scheduling`, solo si lo pides con `asap` o `alap`, añade los `Delay`.

Para seguir por tu cuenta:

- Repite el GHZ de 15 qubits en línea con 100 semillas distintas en el nivel 1 y
  grafica el histograma de `depth()`.
- Usa `plot_circuit_layout(isa, backend)` para ver qué qubits físicos eligió el
  layout.
- Guía original:
  [transpiler stages](https://quantum.cloud.ibm.com/docs/en/guides/transpiler-stages).
