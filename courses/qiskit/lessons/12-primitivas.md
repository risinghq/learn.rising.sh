# Las primitivas: Sampler y Estimator

Ejecutar un circuito no es llamar al backend a pelo. Se usa una primitiva: la
instrucción más pequeña con la que se construye algo útil a un nivel de
abstracción. Hay dos: `Sampler`, que devuelve las cadenas de bits medidas, y
`Estimator`, que calcula valores esperados de observables.

Necesitas construir circuitos con `QuantumCircuit`, `h`, `cx` y `measure_all`, y
leer conteos con `get_counts`, como en la primera lección.

## El mismo estado, dos preguntas

Las dos tareas más comunes de un computador cuántico son estimar valores
esperados y muestrear estados:

- `Estimator` calcula $\langle\psi|\,O\,|\psi\rangle$. Recibe el circuito
  **sin** mediciones y los observables.
- `Sampler` muestrea el registro de salida. Recibe el circuito **con**
  mediciones y devuelve los bits de cada disparo.

### Antes de ejecutar, apuesta

Sobre el estado de Bell, `Estimator` recibe tres observables: `ZZ` (los dos
qubits a la vez), `ZI` (solo el qubit 1) y `XX` (ambos en la base X). ¿Qué tres
valores esperados devuelve?

1. `[1, 1, 1]`
2. `[1, 0, 1]`
3. `[0, 0, 0]`
4. `[1, 0, 0]`

Elige una y ejecuta el código.

```python
from qiskit import QuantumCircuit
from qiskit.quantum_info import SparsePauliOp
from qiskit.primitives import StatevectorEstimator, StatevectorSampler

bell = QuantumCircuit(2)
bell.h(0)
bell.cx(0, 1)
obs = [SparsePauliOp(p) for p in ["ZZ", "ZI", "XX"]]
print(StatevectorEstimator().run([(bell, obs)]).result()[0].data.evs)

bell.measure_all()
print(StatevectorSampler(seed=3).run([bell], shots=1024).result()[0].data.meas.get_counts())
```

```text
[1. 0. 1.]
{'00': 515, '11': 509}
```

<details>
<summary>Resultado</summary>

Era la opción 2: `[1, 0, 1]`. `ZZ` vale 1 porque los dos qubits siempre
coinciden. `ZI` vale 0 porque el qubit 1 por sí solo es una moneda perfecta.
`XX` vale 1 porque la coincidencia también se da en la base X.

</details>

`Estimator` devuelve números; `Sampler`, cadenas medidas. Es el mismo estado
visto de dos maneras: la primitiva que eliges decide qué pregunta le haces.

**Calcula.** Estima $\langle ZZ\rangle$ a partir de los conteos: cada disparo
aporta $+1$ si los dos bits coinciden y $-1$ si difieren.

<details>
<summary>Respuesta</summary>

Exactamente 1. Los 1024 disparos son `00` o `11`, donde los bits coinciden, así
que el promedio es $(515+509)/1024 = 1$.

</details>

Qiskit escribe el qubit 0 a la derecha de la cadena: en `01` el qubit 1 vale 0 y
el qubit 0 vale 1.

## Clases base e implementaciones

Hay dos niveles. Las clases base `BaseEstimatorV2` y `BaseSamplerV2`, en
`qiskit.primitives`, definen la interfaz común. Sobre ellas se construyen las
implementaciones, todas con la misma forma de uso:

| Implementación                                                                 | Dónde corre           | Para qué                           |
| ------------------------------------------------------------------------------ | --------------------- | ---------------------------------- |
| `qiskit_ibm_runtime.executor_estimator.Estimator` y `executor_sampler.Sampler` | hardware de IBM       | mitigación de errores con opciones |
| `StatevectorEstimator` y `StatevectorSampler`                                  | tu computadora        | simulación exacta, prototipos      |
| `BackendEstimatorV2` y `BackendSamplerV2`                                      | cualquier `BackendV2` | proveedores sin primitivas propias |
| las de Qiskit Aer                                                              | tu computadora        | simulación con ruido               |

El método `run` es igual en todas: recibe una lista de tuplas, una por circuito,
y devuelve un resultado. Las opciones no son iguales: cada implementación
documenta las suyas. En las de IBM, por ejemplo, activar la mitigación de
errores es una línea:

```python
from qiskit_ibm_runtime.executor_estimator import Estimator
from qiskit_ibm_runtime.fake_provider import FakeManilaV2

estimator = Estimator(mode=FakeManilaV2())
estimator.options.resilience_level = 2
print(estimator.options.resilience_level)
```

```text
2
```

Esa capa extra es la ventaja: técnicas avanzadas de mitigación sin
implementarlas tú. Y para un fabricante de hardware, implementar primitivas es
la forma de ofrecer sus mejores capacidades.

## Primitivas de backend

`BackendEstimatorV2` y `BackendSamplerV2` son genéricas: envuelven cualquier
objeto que implemente la interfaz `BackendV2`, aunque su proveedor no tenga
primitivas propias. Dos detalles: `BackendEstimatorV2` no trae mitigación de
errores incorporada, y `BackendSamplerV2` necesita que el backend admita la
opción `memory` para devolver cada disparo.

Aquí `BackendSamplerV2` muestrea el Bell sobre `GenericBackendV2`, un backend
falso con un modelo de ruido:

```python
from qiskit.primitives import BackendSamplerV2
from qiskit.providers.fake_provider import GenericBackendV2
from qiskit.transpiler import generate_preset_pass_manager

backend = GenericBackendV2(2, seed=1)
isa_bell = generate_preset_pass_manager(1, backend=backend).run(bell)
sampler = BackendSamplerV2(backend=backend, options=dict(seed_simulator=3))
conteos = sampler.run([isa_bell], shots=1024).result()[0].data.meas.get_counts()
print(conteos)
```

```text
{'00': 502, '11': 508, '01': 7, '10': 7}
```

Aparecen `01` y `10`: el backend falso mete errores, igual que el hardware real.
`generate_preset_pass_manager` transpila el circuito al juego de puertas del
backend, algo que las primitivas de referencia no pedían.

**Piensa.** Un fabricante te da un backend que solo ofrece `backend.run()`.
¿Cómo usas código estilo primitivas sobre él?

<details>
<summary>Respuesta</summary>

Con `BackendSamplerV2(backend=...)` o `BackendEstimatorV2(backend=...)`: dan la
interfaz de primitiva sobre cualquier `BackendV2`.

</details>

## Tu turno

Tres ejercicios sobre las primitivas: apostar los tres valores esperados del
estado de Bell, cambiar una implementación por otra sin tocar el resto del
código y calcular un valor esperado a partir de conteos.

```sh
rising pull qiskit/3.1
cd 3.1-dos-vistas
rising watch
```

Los otros dos son `qiskit/3.2` y `qiskit/3.3`.

## Para pensar

- En el estado de Bell, ¿por qué `Estimator` da 0 para `ZI` y 1 para `ZZ`?
  Explícalo con lo que saldría en los conteos de `Sampler`.
- `run` es igual en todas las implementaciones, pero las opciones no. ¿Qué
  ventaja y qué riesgo ves al pasar de un simulador a un QPU?

## Resumen

- Una primitiva es la instrucción más simple útil a un nivel de abstracción.
- `Estimator` devuelve valores esperados; `Sampler`, muestras de bits.
- `BaseEstimatorV2` y `BaseSamplerV2` definen la interfaz; las implementaciones
  son las de IBM, `Statevector*`, `Backend*` y las de Aer.
- Todas reciben las mismas entradas; las opciones cambian con la implementación.

Para seguir por tu cuenta:

- Ejecuta el mismo circuito de Bell con `StatevectorSampler` y con
  `BackendSamplerV2(backend=GenericBackendV2(2))`, y compara los conteos.
- Guías originales:
  [primitives](https://quantum.cloud.ibm.com/docs/en/guides/primitives),
  [get-started-with-backend-primitives](https://quantum.cloud.ibm.com/docs/en/guides/get-started-with-backend-primitives).
