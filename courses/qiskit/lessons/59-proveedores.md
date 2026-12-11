# Integrar recursos cuánticos externos

Qiskit no es solo para el hardware de IBM. Cualquier organización que ofrezca
recursos cuánticos puede integrarlos en Qiskit y llegar así a todos sus
usuarios. Esta página muestra las piezas: un `BackendV2` con su `Target` y las
primitivas de ejecución.

No necesitas cuenta: todo corre en tu equipo con `rising` y su extra `web`.

## Qué necesita un proveedor

Dos cosas:

- Un servicio que dé acceso a los **backends**, con un objeto `Target` que
  describa conectividad, puertas base y número de qubits, para que los usuarios
  puedan transpilar.
- Una interfaz de **ejecución** que implemente las primitivas de Qiskit,
  `BaseSamplerV2` y `BaseEstimatorV2`.

## Un BackendV2 mínimo

El núcleo de un `BackendV2` es su `Target`. Construyamos uno para un QPU
imaginario de tres qubits en línea:

```python
from qiskit.circuit import Parameter, Measure
from qiskit.circuit.library import CZGate, RZGate, SXGate, XGate
from qiskit.providers import BackendV2, Options
from qiskit.transpiler import Target, InstructionProperties


class MiQPU(BackendV2):
    def __init__(self):
        super().__init__(name="mi_qpu")
        self._target = Target(num_qubits=3)
        theta = Parameter("θ")
        for puerta in (RZGate(theta), SXGate(), XGate(), Measure()):
            self._target.add_instruction(
                puerta,
                {(q,): InstructionProperties(error=1e-4) for q in range(3)},
            )
        self._target.add_instruction(
            CZGate(),
            {(0, 1): InstructionProperties(error=1e-2), (1, 2): InstructionProperties(error=1e-2)},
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

    def run(self, run_input, **options):
        raise NotImplementedError("aquí se enviaría el trabajo al servicio")


backend = MiQPU()
print(backend.num_qubits, backend.operation_names, backend.coupling_map.get_edges())
```

```text
3 ['rz', 'sx', 'x', 'measure', 'cz'] EdgeList[(0, 1), (1, 2)]
```

Las puertas de un qubit, `RZ`, `√X` y `X`, y la medición viven en los tres
qubits, con su error; la `CZ` solo en los pares (0, 1) y (1, 2). La clase debe
ofrecer `target`, el máximo de circuitos por trabajo, las opciones por defecto y
`run`, que en un proveedor real enviaría el trabajo a su servicio. Con eso el
backend ya informa sus qubits, sus operaciones y su mapa de acoplamiento.

### Antes de transpilar, apuesta

Este circuito aplica una Hadamard al qubit 0 y una CNOT entre el qubit 0 y el 2.
Pero en nuestro QPU esos dos qubits no están conectados: solo hay enlaces entre
0 y 1, y entre 1 y 2. ¿Cuántas puertas CZ crees que tendrá el circuito
transpilado?

<details>
<summary>Resultado</summary>

Una sola. El transpilador colocó los qubits lógicos en físicos vecinos; no hizo
falta ningún SWAP.

</details>

## Transpilar para MiQPU

```python
from qiskit import QuantumCircuit
from qiskit.transpiler import generate_preset_pass_manager

qc = QuantumCircuit(3)
qc.h(0)
qc.cx(0, 2)
isa = generate_preset_pass_manager(1, backend=backend, seed_transpiler=1).run(qc)
print(dict(isa.count_ops()))
```

```text
{'rz': 6, 'sx': 3, 'cz': 1}
```

Sale una sola CZ, junto con seis rotaciones `rz` y tres `sx`: el transpilador
colocó los qubits lógicos 0 y 2 en los físicos 1 y 0, que sí son vecinos. La
CNOT se tradujo a una CZ rodeada de puertas de un qubit, porque la CZ es la
única de dos qubits que el `Target` declara.

## Implementar las primitivas

Para ejecutar, el proveedor implementa las clases base de las primitivas. Un
Estimator propio hereda de `BaseEstimatorV2` y su `run` recibe PUBs y una
precisión:

```python
from qiskit.primitives import BaseEstimatorV2, BasePrimitiveJob


class EstimatorImplementation(BaseEstimatorV2):
    def __init__(self, *, backend, options):
        self._backend = backend
        self._options = options
        self._default_precision = 0.01

    def run(self, pubs, *, precision=None):
        # 1. precisión por defecto  2. validar PUBs
        # 3. crear un BasePrimitiveJob  4. enviarlo al servicio
        ...
```

Los pasos: fijar una precisión por defecto si no se da, validar el formato de
los PUBs, crear un trabajo que herede de `BasePrimitiveJob` y enviarlo al
servicio. Los resultados se devuelven con las estructuras de Qiskit: `DataBin`,
`PubResult` y `PrimitiveResult`.

Como referencia, Qiskit incluye `BackendSamplerV2` y `BackendEstimatorV2`, que
convierten cualquier backend con `run` en primitivas. Si `run` delega en un
simulador local, el backend ya funciona:

```python
from qiskit.primitives import BackendSamplerV2
from qiskit.providers.basic_provider import BasicSimulator


class MiQPUSimulado(MiQPU):
    def run(self, run_input, **options):
        return BasicSimulator().run(run_input, **options)


sampler = BackendSamplerV2(backend=MiQPUSimulado())
ghz = QuantumCircuit(3)
ghz.h(0)
ghz.cx(0, 1)
ghz.cx(1, 2)
ghz.measure_all()
resultado = sampler.run([ghz], shots=256).result()
print(sorted(resultado[0].data.meas.get_counts()))
```

```text
['000', '111']
```

## De BackendV1 a BackendV2

`BackendV1` está obsoleto. Si usas solo `qiskit-ibm-runtime` y Aer, no tienes
que hacer nada: ya usan `BackendV2`. Si usas otro proveedor que se actualizó,
cambian algunos accesos. La idea: `BackendV1` guardaba la información en
`configuration()` y `properties()`; `BackendV2` la concentra en el `Target`, con
atributos planos.

| BackendV1                         | BackendV2                             |
| --------------------------------- | ------------------------------------- |
| `configuration().n_qubits`        | `num_qubits`                          |
| `configuration().basis_gates`     | `operation_names`                     |
| `configuration().coupling_map`    | `coupling_map` (objeto `CouplingMap`) |
| `configuration().max_experiments` | `max_circuits`                        |
| `properties().t1(0)`              | `qubit_properties(0).t1`              |
| `properties().readout_error(0)`   | `target["measure"][(0,)].error`       |

Un detalle: `coupling_map` ahora devuelve un objeto `CouplingMap`, no una lista
de aristas, y es solo una vista parcial del `Target`.

**Piensa.** Tu código de `BackendV1` dice
`rate = backend.properties().readout_error(3)`. ¿Cuál es el equivalente en
`BackendV2`?

<details>
<summary>Respuesta</summary>

`backend.target["measure"][(3,)].error`: el error de lectura es el error de la
instrucción `measure` en ese qubit, dentro del `Target`. `QubitProperties` solo
tiene `t1`, `t2` y `frequency`.

</details>

## Tu turno

Todo corre en tu equipo: no hace falta cuenta. El primer ejercicio completa el
`Target` de `MiQPU`, con sus puertas y los pares donde vive la CZ:

```sh
rising pull qiskit/8.25
cd 8.25-crear-target
rising watch
```

Los otros dos son `qiskit/8.26` (`8.26-duraciones-target`, añadir duraciones al
`Target` para estimar cuánto dura un circuito) y `qiskit/8.27`
(`8.27-run-simulado`, implementar `run` con `BasicSimulator` para que
`BackendSamplerV2` use tu backend).

## Para pensar

- Si el `Target` de `MiQPU` declarara `CX` en lugar de `CZ`, ¿qué cambiaría en
  el circuito transpilado y qué no? ¿Qué parte del proveedor sigue igual?
- Un `BackendV2` solo describe el hardware y la ejecución va en `run`. ¿Por qué
  crees que Qiskit separa esas dos cosas?

## Resumen

- Un proveedor ofrece un `BackendV2` con su `Target`: conectividad, puertas
  base, errores y duraciones.
- La ejecución se expone implementando `BaseSamplerV2` y `BaseEstimatorV2`.
- Los resultados usan las estructuras de Qiskit: `DataBin`, `PubResult`,
  `PrimitiveResult`, `BasePrimitiveJob`.
- De `BackendV1` a `BackendV2`: `configuration()` y `properties()` pasan al
  `target` y a atributos planos.

Para seguir por tu cuenta:

- Añade a `MiQPU` duraciones en las instrucciones y estima la duración de un
  circuito con `estimate_duration`.
- Envuelve `MiQPU` con `BackendSamplerV2`, implementando `run` con un simulador
  de Aer.
- Guías originales:
  [create-a-provider](https://quantum.cloud.ibm.com/docs/en/guides/create-a-provider)
  ·
  [qiskit-backendv1-to-v2](https://quantum.cloud.ibm.com/docs/en/guides/qiskit-backendv1-to-v2).
