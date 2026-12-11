# Plantillas de Qiskit Functions

Las plantillas de Qiskit Functions son ejemplos de código abierto que empaquetan
flujos de investigación reales para ejecutarlos en tu cuenta de Serverless. Vas
a distinguir las dos clases de plantillas, desplegar una en simulador y aplicar
sus buenas prácticas.

Necesitas haber visto Serverless y las funciones del catálogo, las lecciones
anteriores de esta unidad.

## Dos clases de plantillas

- **De implementación**: aplican técnicas avanzadas de experimentos reales. Hoy
  hay una de química y dos de física.
- **Base**: referencias para escribir tu propia función, de circuito o de
  aplicación: diseño de la interfaz, entradas y salidas, mensajes de error,
  puntos de control y pruebas unitarias.

## Química con solvente implícito

La plantilla de química, desarrollada con la Cleveland Clinic, calcula la
energía del estado fundamental y la energía libre de solvatación de una molécula
en un solvente, modelado como un medio dieléctrico continuo, el modelo IEF-PCM.
Por ejemplo, metanol en agua.

Sigue el patrón de Qiskit:

1. **Mapear**: prepara los datos con PySCF y construye un circuito LUCJ con
   amplitudes de un cálculo CCSD.
2. **Optimizar**: lo transpila a un circuito ISA.
3. **Ejecutar**: con `Sampler`.
4. **Posprocesar**: los bits con SQD, más la corrección IEF-PCM.

## Simulación Hamiltoniana con AQC-Tensor

La plantilla de simulación Hamiltoniana muestra cómo construir una función.
Recibe un Hamiltoniano, un estado inicial y observables, y devuelve valores
esperados tras la evolución temporal.

1. **Validar entradas**: lee y comprueba todas las entradas al principio, para
   fallar pronto si falta algo.
2. **AQC-Tensor**: comprime las primeras capas del circuito de Trotter en un
   ansatz más corto, optimizado con estados de producto de matrices hasta una
   fidelidad objetivo.
3. **Resto de Trotter**: añade los pasos que no se comprimieron.
4. **Estimator**: transpila y ejecuta con mitigación.

### Antes de desplegar, apuesta

Pides 10 pasos de Trotter en total y un plan de compresión: 6 de esos pasos se
comprimen en un ansatz de 2 capas, y los que quedan se ejecutan sin comprimir.

```python no-run
job = fn.run(
    hamiltonian=H,
    t_steps=10,
    aqc_segments=[{"n_steps": 6, "ansatz_steps": 2}],
    backend="statevector",
)
```

¿Cuántas capas de Trotter tendrá el circuito del último paso?

<details>
<summary>Resultado</summary>

Seis. Dos capas del ansatz, más los cuatro pasos que no se comprimen:
`ansatz_steps + t_steps - n_steps`.

</details>

## Desplegar una plantilla

Descargas la carpeta `source_files/` del repositorio de la plantilla y la subes
con `QiskitFunction`, como en la lección de Serverless, declarando sus
dependencias de pip. La de AQC + Trotter solo exige tres entradas: el
Hamiltoniano (una cadena unidimensional con vecinos cercanos), el número de
pasos de Trotter y el plan de compresión.

```python no-run
fn = QiskitFunction(
    title="aqc-dynamics-function",
    entrypoint="program.py",
    working_dir="source_files/",
    dependencies=DEPENDENCIES,
)
serverless.upload(fn)
job = fn.run(
    hamiltonian=H,
    t_steps=10,
    aqc_segments=[{"n_steps": 6, "ansatz_steps": 2}],
    backend="statevector",
)  # o "fake", o "runtime"
```

La misma función se ejecuta en tres sitios con el mismo código:

| `backend`     | Qué es                   | QPU |
| ------------- | ------------------------ | --- |
| `statevector` | exacto                   | no  |
| `fake`        | simulación con ruido     | no  |
| `runtime`     | QPU real, con mitigación | sí  |

Prueba primero en los simuladores: no gastan tiempo de QPU. En local, la misma
idea: la cadena de Trotter con `StatevectorEstimator` y con el estimador de Aer
sobre `FakeBelemV2`, que añade el ruido del backend.

```python
from qiskit import QuantumCircuit
from qiskit.primitives import StatevectorEstimator
from qiskit.quantum_info import SparsePauliOp
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_aer.primitives import EstimatorV2 as AerEstimator
from qiskit_ibm_runtime.fake_provider import FakeBelemV2

n = 4


def cadena(k):
    qc = QuantumCircuit(n)
    for _ in range(k):
        for a in range(0, n - 1, 2):
            qc.rzz(0.4, a, a + 1)
        for a in range(1, n - 1, 2):
            qc.rzz(0.4, a, a + 1)
        for a in range(n):
            qc.rx(0.2, a)
    return qc


M = SparsePauliOp.from_sparse_list([("Z", [i], 1 / n) for i in range(n)], num_qubits=n)
circuitos = [cadena(k) for k in range(4)]
exacto = StatevectorEstimator().run([(c, M) for c in circuitos]).result()

fake = FakeBelemV2()
pm = generate_preset_pass_manager(1, backend=fake, seed_transpiler=1)
pubs = []
for c in circuitos:
    isa = pm.run(c)
    pubs.append((isa, M.apply_layout(isa.layout)))
ruidoso = (
    AerEstimator.from_backend(fake, options={"run_options": {"seed_simulator": 3}})
    .run(pubs, precision=0.02)
    .result()
)
for k, (e, r) in enumerate(zip(exacto, ruidoso)):
    print(f"k={k}: exacto {e.data.evs:.4f} | con ruido {r.data.evs:.4f}")
```

```text
k=0: exacto 1.0000 | con ruido 1.0408
k=1: exacto 0.9801 | con ruido 1.0032
k=2: exacto 0.9285 | con ruido 0.9375
k=3: exacto 0.8645 | con ruido 0.8630
```

La versión exacta mide el algoritmo; la versión con ruido anticipa lo que verá
el QPU. Las dos salen del mismo código.

**Piensa.** Tu función tarda 20 minutos en mapear el problema y después falla
porque faltaba un argumento. ¿Qué buena práctica de las plantillas habría
evitado esa pérdida?

<details>
<summary>Respuesta</summary>

Leer y validar las entradas al principio del programa: la función falla en
segundos, antes de gastar recursos.

</details>

## Tu turno

Tres ejercicios con el patrón de una plantilla, en simuladores locales: comparar
la misma cadena en `statevector` y en `fake`, corregir una función para que
valide antes de construir y escribir `pasos_en_qpu` con validación del plan de
compresión.

```sh
rising pull qiskit/7.19
cd 7.19-dos-backends
rising watch
```

Los otros dos son `qiskit/7.20` y `qiskit/7.21`.

## Tu proyecto: hito VIII

El hito ocho del proyecto de espines junta dos técnicas de esta unidad que
persiguen lo mismo desde lados opuestos: OBP absorbe las últimas capas en el
observable y AQC-Tensor comprime las primeras en un ansatz. En la práctica
usarás OBP.

Los ejercicios `qiskit/7.22`, `qiskit/7.23` y `qiskit/7.24` recalculan la cadena
con su evolución exacta, llevan capas al observable con `backpropagate` hasta un
límite de términos y una profundidad máxima, y fijan un presupuesto con
`OperatorBudget`. La práctica recalcula lo de los hitos anteriores, así que no
depende de ellos.

## Tu proyecto: hito X

El informe final reúne lo que necesitas para escribir un resultado reproducible:

$$M(t) = \frac{1}{N}\sum_i \langle Z_i \rangle$$

Recalculas la magnetización de tu cadena de espines: la curva exacta, los pasos
de Trotter y la simulación con el ruido de Fake Fez. Eliges cuántos pasos usar,
equilibrando el error con la profundidad del circuito transpilado. Y escribes el
informe: parámetros, tabla de resultados, versiones de software y la cita de
Qiskit y del QPU. Con las mismas semillas, cualquiera obtiene los mismos
números.

Los ejercicios `qiskit/7.25`, `qiskit/7.26` y `qiskit/7.27` calculan las dos
curvas, eligen el número de pasos bajo una cota de error y profundidad, y
generan el informe en Markdown.

## Para pensar

- ¿Qué errores de tu función descubrirías con `statevector` antes de gastar
  tiempo de QPU, y cuáles solo con `fake`?
- Con un límite fijo de términos, el ahorro de profundidad se queda constante al
  agregar pasos. ¿Qué implica eso para circuitos de Trotter muy largos, y cómo
  te ayudaría AQC-Tensor?

## Resumen

- Plantillas de implementación: química (SQD + IEF-PCM), simulación
  Hamiltoniana, AQC + Trotter.
- Plantillas base: función de circuito y de aplicación, con buenas prácticas.
- Se despliegan en tu cuenta de Serverless:
  `QiskitFunction(..., dependencies=[...])`.
- Validar entradas al principio · probar en `statevector` o `fake` antes de
  `runtime`.

Para seguir por tu cuenta:

- Clona el
  [repositorio de plantillas](https://github.com/qiskit-community/qiskit-function-templates)
  y lee la plantilla base de función de circuito.
- Sigue el tutorial de
  [dispersión de neutrones](https://quantum.cloud.ibm.com/docs/en/tutorials/simulate-neutron-scattering-with-a-serverless-workflow),
  que usa la plantilla AQC + Trotter.
- Guías originales:
  [qiskit-function-templates](https://quantum.cloud.ibm.com/docs/en/guides/qiskit-function-templates),
  [function-template-chemistry-workflow](https://quantum.cloud.ibm.com/docs/en/guides/function-template-chemistry-workflow),
  [function-template-hamiltonian-simulation](https://quantum.cloud.ibm.com/docs/en/guides/function-template-hamiltonian-simulation)
  y
  [function-template-aqc-trotter](https://quantum.cloud.ibm.com/docs/en/guides/function-template-aqc-trotter).
