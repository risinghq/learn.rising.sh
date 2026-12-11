# Postselección

Postseleccionar significa conservar solo algunas muestras después de medir. En
esta lección no elegimos un resultado por tener una propiedad física deseada:
buscamos señales de que el dispositivo pudo sufrir un error no Markoviano y
descartamos las muestras que fallan esos controles.

La técnica cambia la distribución observada y reduce el número de disparos
útiles. Hay que reportar cuántas muestras sobreviven, no solo el resultado
filtrado. Filtrar no es corrección: no recupera el estado perdido.

Necesitas las lecciones anteriores de esta unidad.

## Comprobar que el bit se invierte

La guía añade el control al final del circuito:

1. Se miden los qubits activos, como siempre.
2. Se aplica a cada uno un pulso X lento, una rotación $RX(\pi)$.
3. Se vuelve a medir.
4. Si todo fue bien, la segunda medición es la primera invertida. Si no
   coincide, ese disparo probablemente sufrió un error lento o correlacionado y
   se descarta.

Estas herramientas vienen del paquete de utilidades de los addons,
`qiskit-addon-utils`; en las versiones más recientes del cliente también están
en `qiskit-mitigation`, que además permite controles al inicio del circuito.

Es un detector parcial: no revisa todos los errores, y el pulso de control
también tiene imperfecciones.

## Los qubits vecinos también cuentan

Un qubit que el circuito no usa puede ser vecino de uno activo. Por el
acoplamiento, ese espectador aporta información sobre errores correlacionados,
así que también se mide y se controla. El pase que añade los espectadores usa el
mapa de acoplamiento del backend para encontrarlos. Y como el pulso lento es una
RX, hace falta un backend con puertas fraccionales.

## Añadir los controles

El ejemplo de la guía prepara un GHZ de cuatro qubits y lo transpila para un
backend con puertas fraccionales. Un `PassManager` con dos pases añade las
medidas de los espectadores y el control de inversión. El circuito resultante se
ejecuta con `Executor`, y el resultado trae cuatro registros: `meas` y `spec`,
antes del pulso, y `meas_ps` y `spec_ps`, después. Este ejemplo necesita una
cuenta de IBM:

```python no-run
from qiskit.transpiler import PassManager, generate_preset_pass_manager
from qiskit_ibm_runtime import QiskitRuntimeService, QuantumProgram, Executor
from qiskit_addon_utils.noise_management.post_selection.transpiler.passes import (
    AddPostSelectionMeasures,
    AddSpectatorMeasures,
)

backend = QiskitRuntimeService().least_busy(use_fractional_gates=True)
transpiled = generate_preset_pass_manager(optimization_level=3, backend=backend).run(circuit)
post_selection_pm = PassManager(
    [
        AddSpectatorMeasures(backend.coupling_map, add_barrier=True),
        AddPostSelectionMeasures(x_pulse_type="rx"),
    ]
)
template_circuit_ps = post_selection_pm.run(transpiled)

program = QuantumProgram(shots=4000)
program.append_circuit_item(template_circuit_ps)
executor_result = Executor(backend).run(program).result()[0]
print(list(executor_result.keys()))  # ['meas', 'spec', 'meas_ps', 'spec_ps']
```

## La máscara decide qué queda

`PostSelector` interpreta esos registros. Se crea a partir del circuito con los
controles y del mapa de acoplamiento, y `compute_mask` devuelve una máscara
booleana con un valor por disparo: `True` conserva, `False` descarta.

Hay dos estrategias:

| Estrategia | Descarta el disparo si…                                 |
| ---------- | ------------------------------------------------------- |
| `node`     | algún bit no se invirtió                                |
| `edge`     | en alguna arista no se invirtió ninguno de los dos bits |

La guía calcula las dos y las combina con un `&` lógico; en su ejemplo en un QPU
se conserva el 83,3 % de los disparos.

### Antes de combinar, apuesta

`node` descarta el disparo si algún qubit no invirtió su bit. `edge` mira cada
arista del mapa de acoplamiento y solo descarta si en alguna arista no se
invirtió ninguno de los dos bits. `mask_node & mask_edge`, ¿cuántos disparos
conserva, comparado con `node` solo?

1. Menos que `node`.
2. Los mismos que `node`.
3. Los mismos que `edge`.
4. Más que `node` y que `edge`.

Lo comprobamos en un GHZ de cuatro qubits en línea, con los controles, en Aer
con un 3 % de error de lectura y un 2 % por CNOT:

```python
import numpy as np
from qiskit import QuantumCircuit
from qiskit.transpiler import PassManager
from qiskit_aer import AerSimulator
from qiskit_aer.noise import NoiseModel, ReadoutError, depolarizing_error
from qiskit_addon_utils.noise_management.post_selection import PostSelector
from qiskit_addon_utils.noise_management.post_selection.transpiler.passes import (
    AddPostSelectionMeasures,
)

ghz = QuantumCircuit(4)
ghz.h(0)
for q in range(3):
    ghz.cx(q, q + 1)
ghz.measure_all()
ghz_ps = PassManager([AddPostSelectionMeasures(x_pulse_type="rx")]).run(ghz)

modelo = NoiseModel()
modelo.add_all_qubit_readout_error(ReadoutError([[0.97, 0.03], [0.03, 0.97]]))
modelo.add_all_qubit_quantum_error(depolarizing_error(0.02, 2), ["cx"])
sim = AerSimulator(noise_model=modelo, seed_simulator=11)
memoria = sim.run(ghz_ps, shots=4000, memory=True).result().get_memory()


def bits(i):
    return np.array([[b == "1" for b in reversed(m.split()[i])] for m in memoria])


datos = {"meas": bits(1), "meas_ps": bits(0)}
selector = PostSelector.from_circuit(ghz_ps, [(0, 1), (1, 2), (2, 3)])
mask_node = selector.compute_mask(datos, strategy="node")
mask_edge = selector.compute_mask(datos, strategy="edge")
print(
    f"node: {mask_node.mean():.1%} · edge: {mask_edge.mean():.1%} · node & edge: {(mask_node & mask_edge).mean():.1%}"
)
```

```text
node: 78.5% · edge: 98.6% · node & edge: 78.5%
```

<details>
<summary>Resultado</summary>

Era la opción 2: `node & edge` conserva exactamente lo mismo que `node`. Todo
disparo que pasa `node` ya tiene todos sus bits invertidos, así que pasa también
`edge`: el `&` no añade ningún filtro. La estrategia estricta es `node`; `edge`
es la permisiva.

</details>

## ¿Mejoró el resultado?

La guía compara la distribución con la ideal, mitad `0000` y mitad `1111`. Sin
postselección, la fidelidad con la distribución ideal es 0,9385; con
postselección, 0,9316: en este caso, un poco peor.

La lección es importante: la postselección puede mejorar mucho los resultados
cuando hay errores no Markovianos, pero no es una solución completa, cuesta
disparos, y hay que comprobar su efecto en cada caso. Reporta la fracción
conservada y compara con y sin filtrar.

**Piensa.** `mask[i]` vale `True` para uno de tus disparos. ¿Qué significa?

<details>
<summary>Respuesta</summary>

Que ese disparo pasó los controles y se conserva. La máscara no corrige el bit
ni vuelve a ejecutar nada: el disparo ya ocurrió.

</details>

**Piensa.** De las dos estrategias, ¿cuál conserva más muestras?

<details>
<summary>Respuesta</summary>

`edge`, porque es más permisiva: `node` descarta por cualquier qubit que falle,
y todo disparo que pasa `node` también pasa `edge`.

</details>

## Tu turno

Tres ejercicios: calcular la fidelidad del GHZ con los disparos que conserva una
máscara, escribir la máscara `node`, que exige que todos los bits pasen el
control, y escribir la máscara `edge`, que exige un bit que pase en cada arista.

```sh
rising pull qiskit/5.25
cd 5.25-fidelidad-filtrada
rising watch
```

Los otros dos son `qiskit/5.26` y `qiskit/5.27`.

## Para pensar

- Con un error de lectura del 10 % sobrevive menos de la mitad de los disparos.
  ¿Qué información pierdes al descartarlos, y cómo se lo contarías a quien lea
  tu resultado?
- La guía mostró un caso en que filtrar empeoró un poco la fidelidad. ¿Qué
  comprobaciones harías antes de usar postselección en tu cadena de Ising?

## Resumen

- Los controles de inversión de bit (medir, X lento, medir otra vez) detectan
  algunas fluctuaciones lentas y errores correlacionados.
- Se pueden agregar al circuito en qubits activos y en sus espectadores
  conectados, con `AddSpectatorMeasures` y `AddPostSelectionMeasures`.
- `PostSelector.compute_mask` genera una máscara por disparo: `True` conserva y
  `False` descarta; `node` es estricta y `edge` permisiva.
- Filtrar puede ayudar, pero cuesta disparos y no corrige todos los errores:
  mide cuánto descartas y compara con y sin filtrar.

Para seguir por tu cuenta:

- En un conjunto de muestras con controles pre y post, compara las estrategias
  `node` y `edge` e informa la fracción que conserva cada una.
- Guía original:
  [post-selection](https://quantum.cloud.ibm.com/docs/en/guides/post-selection).
