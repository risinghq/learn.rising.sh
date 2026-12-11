# Qué es Qiskit

«Qiskit» puede referirse a varias cosas. Esta página ordena el mapa: el SDK de
código abierto, el servicio de cómputo de IBM y el ecosistema alrededor.

Necesitas haber instalado `rising` con su extra `web`, que trae Qiskit.

## No es un solo paquete

En el centro está el **SDK**: el paquete `qiskit`, de código abierto. Con él
construyes circuitos, los transformas y los ejecutas en simuladores.

El **IBM Quantum Compute Service** ejecuta circuitos en los procesadores
cuánticos de IBM, en la nube. Tu programa habla con él a través del paquete
`qiskit-ibm-runtime`. Antes se llamaba Qiskit Runtime.

Alrededor hay un **ecosistema** de proyectos que se conectan con Qiskit sin ser
parte de él.

## Los módulos del SDK

Cinco módulos cubren casi todo lo que harás:

| Módulo                   | Para qué sirve                                      |
| ------------------------ | --------------------------------------------------- |
| `qiskit.circuit`         | construir circuitos: registros, puertas, parámetros |
| `qiskit.circuit.library` | puertas y circuitos ya hechos                       |
| `qiskit.quantum_info`    | estados, operadores y canales, de forma exacta      |
| `qiskit.transpiler`      | adaptar y optimizar circuitos para un QPU real      |
| `qiskit.primitives`      | Sampler y Estimator: ejecutar circuitos             |

Este ejemplo usa tres módulos: la biblioteca para construir un estado de Bell
puerta a puerta, `quantum_info` para calcular su estado exacto y el transpilador
para reescribirlo en las puertas `rz`, `sx` y `cz` de un dispositivo imaginario
en línea.

```python
from qiskit import QuantumCircuit
from qiskit.circuit.library import CXGate, HGate
from qiskit.quantum_info import Statevector
from qiskit.transpiler import CouplingMap, generate_preset_pass_manager

qc = QuantumCircuit(2)
qc.append(HGate(), [0])
qc.append(CXGate(), [0, 1])

estado = Statevector(qc)
print({str(k): round(float(v), 4) for k, v in estado.probabilities_dict().items()})

pm = generate_preset_pass_manager(
    optimization_level=1,
    basis_gates=["rz", "sx", "cz"],
    coupling_map=CouplingMap.from_line(qc.num_qubits),
)
print(dict(pm.run(qc).count_ops()))
```

```text
{'00': 0.5, '11': 0.5}
{'rz': 6, 'sx': 3, 'cz': 1}
```

`append` añade una puerta sobre los qubits que le indicas. `probabilities_dict`
da la probabilidad exacta de cada cadena, sin simular mediciones. El
transpilador reescribió el circuito con las tres puertas base que pediste.

## Observables y valores esperados

Un observable se escribe como cadena de Pauli: un carácter por qubit, la letra
donde actúa y `I` donde no. El qubit 0 es el carácter de la derecha: `"IZ"` es
$Z$ en el qubit 0 y la identidad en el 1.

Con `quantum_info` el valor esperado de un observable es exacto:

```python
from qiskit.quantum_info import SparsePauliOp

z0 = SparsePauliOp("IZ")
zz = SparsePauliOp("ZZ")
xx = SparsePauliOp("XX")
print(round(estado.expectation_value(zz).real, 4))
print(round(estado.expectation_value(xx).real, 4))
print(round(estado.expectation_value(z0).real, 4))
```

```text
1.0
1.0
0.0
```

El estado de Bell da 1 en $ZZ$ y en $XX$: los dos qubits coinciden en ambas
bases, algo que dos monedas trucadas no pueden imitar. En cambio, cada qubit por
separado vale 0 en $Z$: su resultado es aleatorio.

**Piensa.** Quieres el valor esperado exacto de un observable sobre un estado,
sin simular mediciones. ¿Qué módulo lo calcula?

<details>
<summary>Respuesta</summary>

`qiskit.quantum_info`. El transpilador transforma circuitos, la biblioteca los
construye y `qiskit-ibm-runtime` envía trabajos a hardware de IBM. Ninguno de
los tres calcula con estados.

</details>

### Antes de ver el servicio, apuesta

IBM ofrece tres maneras de enviar trabajo: un trabajo suelto (`job`), una sesión
(`session`, para cargas iterativas) y un lote (`batch`, para enviar todo de una
vez). Una de ellas no está disponible en el plan gratuito, el plan Open. ¿Cuál
crees que es?

<details>
<summary>Resultado</summary>

La sesión. Con el plan Open puedes enviar trabajos sueltos y lotes, pero no
sesiones.

</details>

## IBM Quantum Compute Service

El servicio ejecuta tus circuitos en procesadores cuánticos reales. No solo
ejecuta: añade recursos clásicos y cuánticos para devolver mejores resultados,
con supresión de errores, como el desacoplamiento dinámico, y mitigación, como
la extrapolación a ruido cero (ZNE) o la corrección de lectura (TREX).

¿Es todo de código abierto? No todo. El software que ejecuta tu programa en el
dispositivo, incluida la mitigación, es cerrado. Son abiertos el cliente
`qiskit-ibm-runtime`, el SDK que corre en el servidor y parte del software de
mitigación.

Todo se administra desde IBM Quantum Platform: usuarios, planes, trabajos. Para
ejecutar creas una **instancia**, y cada instancia tiene un identificador, el
**CRN** (Cloud Resource Name), que necesitas para enviar trabajos.

## El ecosistema

Fuera del SDK hay proyectos que extienden Qiskit:

- **Qiskit Aer**: simuladores con modelos de ruido realistas; lo mantiene IBM.
- **mthree**: mitigación de errores de lectura.
- **qBraid**: gestión de trabajos cuánticos en distintas plataformas.

Los **addons** de Qiskit son otra cosa: herramientas de investigación,
modulares, para diseñar algoritmos a escala de utilidad. Y para comparar el
rendimiento del software, IBM publica **Benchpress**, el paquete con más de mil
pruebas que usa para medir el SDK.

## Serverless y Functions

Qiskit Serverless ejecuta cargas de trabajo que mezclan recursos clásicos y
cuánticos: paraleliza el pre y el posprocesamiento, mantiene trabajos largos en
la nube aunque apagues tu laptop y despliega programas reutilizables.

Las Qiskit Functions son servicios ya armados. Las funciones de circuito reciben
circuitos abstractos y observables, y se encargan de transpilar, suprimir y
mitigar errores. Las funciones de aplicación cubren el flujo entero, con
entradas y salidas del dominio, como un problema de optimización. Están
disponibles para los planes Premium, Flex y On-Prem.

**Piensa.** Solo quieres simular circuitos pequeños en tu computadora, sin
cuenta de IBM. ¿Qué necesitas instalar como mínimo?

<details>
<summary>Respuesta</summary>

Solo `qiskit`. El SDK trae primitivas que calculan el estado exacto y toman
muestras de él. El cliente de IBM solo hace falta para usar sus QPUs, y el
catálogo o Serverless son para cargas en la nube.

</details>

## Tu turno

Tres ejercicios sobre los módulos del SDK. El primero pasa un estado de Bell por
`circuit.library`, `quantum_info` y `transpiler`:

```sh
rising pull qiskit/8.1
cd 8.1-bell-por-modulos
rising watch
```

Los otros dos son `qiskit/8.2` (`8.2-observable-z0`, el observable $Z$ del qubit
0 como `SparsePauliOp`) y `qiskit/8.3` (`8.3-valor-esperado`, el valor esperado
exacto desde el vector de estado).

## Para pensar

- Explica con tus palabras la diferencia entre el SDK `qiskit` y el servicio IBM
  Quantum Compute. ¿Qué instalarías para cada uno?
- Piensa en un problema que te interese, como química u optimización. ¿Qué parte
  del mapa usarías: solo el SDK, un addon o una Function? ¿Por qué?

## Resumen

- **SDK** `qiskit`: `circuit`, `circuit.library`, `quantum_info`, `transpiler`,
  `primitives`.
- **IBM Quantum Compute**: QPUs, supresión y mitigación de errores; modos `job`,
  `session` y `batch`.
- **Ecosistema y addons**: Aer, mthree, qBraid y herramientas de investigación.
- **Serverless** y **Functions**: flujos completos en la nube.

Para seguir por tu cuenta:

- Explora el catálogo del ecosistema en
  [qiskit.github.io/ecosystem](https://qiskit.github.io/ecosystem/) y elige un
  proyecto que te interese.
- Lee los principios de
  [computación cuántica responsable](https://quantum.cloud.ibm.com/docs/en/responsible-quantum-computing)
  de IBM.
- Guías originales: [index](https://quantum.cloud.ibm.com/docs/en/guides/) ·
  [tools-intro](https://quantum.cloud.ibm.com/docs/en/guides/tools-intro) ·
  [compute-services](https://quantum.cloud.ibm.com/docs/en/guides/compute-services).
