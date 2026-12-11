# Versiones y migraciones

Qiskit usa versionado semántico con soporte extendido para la versión mayor
anterior. Vas a ver cómo migrar a la 1.0 y a la 2.0, qué cambia con las
primitivas del lado del cliente y dónde seguir las novedades.

Necesitas conocer el transpilador, el control clásico de las unidades anteriores
y las primitivas con sus opciones. No necesitas una cuenta: todo se comprueba en
local.

## Versionado semántico

El número de versión `X.Y.Z` se divide en tres partes:

| Nivel  | Frecuencia        | Contenido                                  |
| ------ | ----------------- | ------------------------------------------ |
| mayor  | al menos cada año | cambios incompatibles                      |
| menor  | cada ~3 meses     | funciones nuevas, parches y obsolescencias |
| parche | según necesidad   | correcciones y documentación               |

Y además: cuando sale una nueva versión mayor, la anterior sigue recibiendo
correcciones durante al menos seis meses y parches de seguridad durante un año.
La API pública de la que habla la política es lo que está documentado y sin
guion bajo inicial; las versiones de Python y de las dependencias no forman
parte.

## Qiskit 1.0: el fin del metapaquete

Antes de la 1.0, `qiskit` era un metapaquete: el código vivía en `qiskit-terra`
y al instalar `qiskit` venían varios. Con la 1.0 el código pasó al propio
`qiskit`, y los demás (Aer, IBM Runtime) se instalan aparte.

No se puede actualizar desde dentro: hay que crear un entorno virtual nuevo con
un archivo de restricciones que impida reinstalar `qiskit-terra`.

```sh
python -m venv ~/.virtualenvs/qiskit_1.0
source ~/.virtualenvs/qiskit_1.0/bin/activate
echo "qiskit-terra" > constraints.txt
pip install -c constraints.txt qiskit
```

Para revisar el código viejo, `flake8-qiskit-migration` detecta importaciones,
métodos, módulos o patrones que ya no funcionan, como
`from qiskit import execute`.

## Qiskit 2.0

Tres cambios principales. Primero, `c_if` desapareció: el control clásico va con
bloques `if_test` sobre el registro entero.

### Antes de ejecutar, apuesta

Un circuito aplica una Hadamard a dos qubits, los mide en un registro `cr` y
abre un bloque `if_test` que aplica una X cuando `cr` vale 3. ¿Qué imprime
`dict(qc.count_ops())`?

<details>
<summary>Resultado</summary>

`{'h': 2, 'measure': 2, 'if_else': 1}`: el condicional queda en una sola
operación `if_else`.

</details>

```python
from qiskit.circuit import QuantumCircuit, QuantumRegister, ClassicalRegister

qr, cr = QuantumRegister(2, "q"), ClassicalRegister(2, "c")
qc = QuantumCircuit(qr, cr)
qc.h([0, 1])
qc.measure(qr, cr)
with qc.if_test((cr, 3)):
    qc.x(0)
print(dict(qc.count_ops()))
```

```text
{'h': 2, 'measure': 2, 'if_else': 1}
```

Segundo: las instrucciones ya no llevan `duration` ni `unit`; eso ahora vive en
el `Target` del backend. Para la duración de un circuito ya transpilado se usa
`estimate_duration`.

```python
from qiskit.providers.fake_provider import GenericBackendV2

target = GenericBackendV2(5, seed=1).target
print(getattr(target["cx"][2, 4], "duration", None))
```

```text
6.97524e-07
```

Tercero: se eliminó por completo `qiskit.pulse` (el uso era bajo y costaba
mantenerlo).

## El transpilador en 2.0

Las restricciones sueltas (`backend_properties`, `instruction_durations`,
`timing_constraints`) también desaparecieron: todo va en un `Target`. Se
construye de cero con `Target()` más `add_instruction`, se saca de un backend
falso como `GenericBackendV2` o se monta con `Target.from_configuration`. Pasar
`coupling_map` o `basis_gates` junto a `backend` no sigue con las restricciones;
da una advertencia, porque esas restricciones venían del `Target`, no del
backend.

```python
from qiskit import QuantumCircuit
from qiskit.circuit.library import CXGate, XGate
from qiskit.transpiler import Target, InstructionProperties, generate_preset_pass_manager

target = Target(num_qubits=2)
target.add_instruction(CXGate(), {(0, 1): InstructionProperties(error=1e-4, duration=5e-7)})
target.add_instruction(
    XGate(),
    {
        (0,): InstructionProperties(error=1e-5, duration=5e-8),
        (1,): InstructionProperties(error=2e-5, duration=6e-8),
    },
)
pm = generate_preset_pass_manager(target=target)
print(pm.run(QuantumCircuit(2)).num_qubits)
```

```text
2
```

## Primitivas del lado del cliente

Desde `qiskit-ibm-runtime` 0.50, `Sampler` y `Estimator` están reimplementados
del lado del cliente, sobre `Executor`: puedes abrir el código y ver qué hace.
Migrar casi siempre es cambiar las importaciones: las primitivas salen de
`executor_sampler` y `executor_estimator` en lugar del paquete raíz, y las
opciones de `options_models`.

```python
from qiskit_ibm_runtime.executor_sampler import Sampler
from qiskit_ibm_runtime.executor_estimator import Estimator
from qiskit_ibm_runtime.options_models import EstimatorOptions, SamplerOptions
```

`mode`, `options` y `run` son iguales, y la estructura de PUBs y de los
resultados también.

### Antes de asignar, apuesta

Las opciones de la primitiva nueva son modelos de Pydantic con validación. Si
asignas una opción que se quitó, como `options.seed_estimator = 1`, ¿qué pasa?

<details>
<summary>Resultado</summary>

Un `ValidationError`: el modelo valida cada asignación y rechaza lo que no
existe.

</details>

## Qué cambia en las opciones

Las opciones son modelos de Pydantic: para pasarlas a diccionario se usa
`model_dump` en lugar de `asdict`, y asignar una opción eliminada lanza
`ValidationError`.

```python
from qiskit_ibm_runtime.options_models import EstimatorOptions

options = EstimatorOptions()
options.default_shots = 2000
print(options.model_dump()["default_shots"])
try:
    options.seed_estimator = 1
except Exception as exc:
    print(type(exc).__name__)
```

```text
2000
ValidationError
```

Más cambios: en un mismo trabajo no se pueden mezclar valores distintos de
disparos ni de precisión; se agrupan los PUBs por valor, un trabajo por grupo y
todos en un lote. Y para PEA y PEC ya no hay aprendizaje de ruido implícito: se
hace con `NoiseLearnerV3` y el modelo se pasa al Estimator. Para probar sin
cuenta, el pase `ConvertISAToClifford` de `qiskit_ibm_runtime` convierte el
circuito ISA en Clifford, rápido de simular, aunque pierde el layout: el
observable se adapta con el layout del circuito original.

```python
from qiskit.transpiler import PassManager, generate_preset_pass_manager
from qiskit_ibm_runtime.fake_provider import FakeFez
from qiskit_ibm_runtime.transpiler.passes import ConvertISAToClifford

qc = QuantumCircuit(2)
qc.rx(0.3, 0)
qc.cx(0, 1)
isa = generate_preset_pass_manager(1, backend=FakeFez(), seed_transpiler=1).run(qc)
clifford = PassManager([ConvertISAToClifford()]).run(isa)
print(clifford.layout)
```

```text
None
```

**Calcula.** Tienes tres PUBs en la misma estimación: A y C con precisión
$0{,}01$ y B con $0{,}05$. ¿En cuántos trabajos van?

<details>
<summary>Respuesta</summary>

Dos: los que comparten valor pueden ir juntos; cada valor distinto de precisión
es un trabajo aparte. Los dos salen en un mismo lote.

</details>

## Seguir las novedades

Hay registros de cambios por producto: el SDK, el cliente y el servicio de
computación, el servicio de transpilación, los addons, las funciones y las
skills. Las recientes: la plataforma se renombró a IBM Quantum Compute Service y
tiene un plan Enterprise; `ibm_phoenix` es el Nighthawk r2; el cliente 0.50 trae
los cambios de las primitivas; y Composer ya entiende OpenQASM 3.

## Tu turno

Tres ejercicios de migración en Python puro: cambiar un `c_if` por un bloque
`if_test`, volcar las opciones con `model_dump` y partir una lista de PUBs por
precisión.

```sh
rising pull qiskit/8.37
cd 8.37-condicion-if-test
rising watch
```

Los otros dos son `qiskit/8.38` y `qiskit/8.39`.

## Tu proyecto: hito IX

El hito nueve migra el código de la cadena de espines a las primitivas del lado
del cliente: el Estimator calcula la magnetización y el Sampler las cuentas, y
todo se empaqueta como módulo. Los ejercicios `qiskit/7.16`, `qiskit/7.17` y
`qiskit/7.18` escriben la referencia, el Estimator migrado y la lectura de los
conteos.

## Para pensar

- Qiskit separa cambios incompatibles (versión mayor) de funciones nuevas
  (versión menor). ¿Cómo usarías eso para decidir cuándo actualizar un proyecto
  que depende de Qiskit?
- En la migración al Estimator del lado del cliente, ¿qué esperas que siga igual
  y qué revisarías primero? ¿Cómo lo comprobarías sin una cuenta?

## Resumen

- Versionado semántico `X.Y.Z`: mayor al menos cada año, menor cada ~3 meses; la
  mayor anterior se mantiene al menos seis meses y un año para seguridad.
- Qiskit 1.0: fin del metapaquete (`qiskit-terra`); entorno nuevo y
  `flake8-qiskit-migration`.
- Qiskit 2.0: sin `c_if` (usa `if_test`), sin `qiskit.pulse` y el `Target` en
  lugar de restricciones sueltas.
- `qiskit-ibm-runtime` 0.50: Sampler/Estimator del lado del cliente sobre
  `Executor`; opciones Pydantic con `model_dump` y `ValidationError`; sin
  mezclar precisión en un trabajo; `NoiseLearnerV3` explícito.

Para seguir por tu cuenta:

- Ejecuta `flake8-qiskit-migration` sobre un cuaderno viejo de Qiskit 0.x y
  corrige lo que encuentre.
- Migra a las primitivas del lado del cliente un script tuyo con Estimator y
  compara `job.inputs` antes y después.
- Guías originales:
  [qiskit-sdk-version-strategy](https://quantum.cloud.ibm.com/docs/en/guides/qiskit-sdk-version-strategy),
  [qiskit-2.0](https://quantum.cloud.ibm.com/docs/en/guides/qiskit-2.0),
  [qiskit-1.0](https://quantum.cloud.ibm.com/docs/en/guides/qiskit-1.0),
  [metapackage-migration](https://quantum.cloud.ibm.com/docs/en/guides/metapackage-migration),
  [qiskit-1.0-installation](https://quantum.cloud.ibm.com/docs/en/guides/qiskit-1.0-installation),
  [qiskit-1.0-features](https://quantum.cloud.ibm.com/docs/en/guides/qiskit-1.0-features),
  [migrate-to-client-side-primitives](https://quantum.cloud.ibm.com/docs/en/guides/migrate-to-client-side-primitives)
  y
  [changelog-qiskit](https://quantum.cloud.ibm.com/docs/en/guides/changelog-qiskit).
