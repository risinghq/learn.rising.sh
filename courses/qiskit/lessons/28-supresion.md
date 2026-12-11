# Supresión: desacoplamiento dinámico y twirling

La supresión intenta que el circuito sufra menos ruido antes de leer el
resultado. Esta lección cubre dos técnicas que el servicio puede aplicar al
ejecutar: el desacoplamiento dinámico y el twirling de Pauli. No son puertas
mágicas que se agregan sin costo: pueden ayudar en el caso adecuado y empeorar
un circuito que ya está muy ocupado.

Necesitas saber transpilar para un backend concreto y contar operaciones de un
circuito.

## Desacoplamiento dinámico

Al programar el circuito, un qubit puede pasar un rato sin puertas mientras
otros siguen trabajando. Durante esa espera, interacciones no deseadas pueden
acumular un error de fase.

El desacoplamiento dinámico inserta una secuencia de pulsos en ese hueco. La
secuencia está construida para que, en el caso ideal, el conjunto equivalga a
identidad; físicamente, ayuda a cancelar parte de la interacción no deseada:

$$\text{puerta} \;\to\; \text{espera} \;\to\; \underbrace{X \cdot X}_{=\,\mathbb{1}} \;\to\; \text{puerta}$$

### Antes de rellenar los huecos, apuesta

El circuito de prueba tiene tres qubits: una H, tres CNOT entre los qubits 0 y
1, una CNOT entre 1 y 2, y una H final. Se transpila para un backend falso de
cinco qubits con layout fijo, sin optimizar, para que las esperas sean las del
circuito original.

Rellenaremos los huecos con la secuencia XX. ¿Qué esperas?

1. Ningún pulso: no hay huecos.
2. 2 pulsos X y la misma operación.
3. 4 pulsos X y la misma operación.
4. 2 pulsos X y una operación distinta.

```python
from qiskit import QuantumCircuit, transpile
from qiskit.circuit.library import XGate
from qiskit.quantum_info import Operator
from qiskit.transpiler import PassManager
from qiskit.transpiler.passes import ALAPScheduleAnalysis, PadDynamicalDecoupling
from qiskit_ibm_runtime.fake_provider import FakeManilaV2

fake = FakeManilaV2()
logico = QuantumCircuit(3)
logico.h(0)
for _ in range(3):
    logico.cx(0, 1)
logico.cx(1, 2)
logico.h(2)
isa = transpile(logico, fake, optimization_level=0, initial_layout=[0, 1, 2], seed_transpiler=1)

pm = PassManager(
    [
        ALAPScheduleAnalysis(target=fake.target),
        PadDynamicalDecoupling(target=fake.target, dd_sequence=[XGate(), XGate()]),
    ]
)
con_dd = pm.run(isa)


def pulsos_x(qc):
    return sum(1 for inst in qc.data if inst.operation.name == "x")


print("pulsos X añadidos:", pulsos_x(con_dd) - pulsos_x(isa))
print("misma operación:", Operator(isa).equiv(Operator(con_dd)))
```

```text
pulsos X añadidos: 2
misma operación: True
```

<details>
<summary>Resultado</summary>

Era la opción 2. `ALAPScheduleAnalysis` programa el circuito y
`PadDynamicalDecoupling` rellena los huecos con la secuencia de dos X: se añaden
2 pulsos y la operación es la misma. El desacoplamiento solo rellena esperas con
una identidad; que sirva en un dispositivo real depende de lo bien calibrados
que estén esos pulsos.

</details>

## La secuencia depende del dispositivo

No hay una única secuencia mejor para todos los circuitos:

| Opción | Idea                                       |
| ------ | ------------------------------------------ |
| `XX`   | dos pulsos X durante el intervalo inactivo |
| `XpXm` | rotaciones X positivas y negativas         |
| `XY4`  | secuencia más larga que intercala X e Y    |

La duración y la calibración de los pulsos importan: la identidad matemática no
convierte pulsos imperfectos en pulsos perfectos.

El desacoplamiento dinámico es más prometedor cuando hay huecos largos y qubits
inactivos. Si las operaciones ya llenan casi todo el tiempo, puede no haber nada
que proteger. Y si los pulsos insertados tienen errores importantes, añadirlos
puede empeorar el resultado. Conviene comparar en un problema pequeño y mirar
tanto la calidad como el tiempo de ejecución.

## Twirling de Pauli

El twirling agrega puertas de Pauli elegidas al azar antes y después de ciertas
puertas, normalmente de dos qubits. Las Paulis se eligen en pares para que la
operación ideal total se conserve:

$$P_L \, G \, P_R = G$$

En cambio, cambia la representación del ruido: al promediar las variantes, un
error coherente difícil puede comportarse como un canal de Pauli. La salida
reúne muestras de muchos circuitos aleatorizados; el promedio reduce la
sensibilidad a algunas coherencias, con el costo de más variantes.

| Se conserva              | Se aleatoriza                    |
| ------------------------ | -------------------------------- |
| la puerta ideal `G`      | cómo se distribuye el ruido      |
| el objetivo del circuito | qué variante aporta cada disparo |

### Antes de aleatorizar, apuesta

Comprobemos que el twirling conserva la operación ideal. Para cada variante
elegimos una Pauli al azar, la ponemos antes de la CNOT, y ponemos después la
Pauli que resulta de empujarla a través de la CNOT. Generamos 40 variantes.
¿Cuántas implementan exactamente la misma operación que una CNOT sola?

1. Las 40.
2. Unas 20, la mitad.
3. Solo las que eligen la identidad antes.
4. Ninguna: son circuitos distintos.

```python
import numpy as np
from qiskit.circuit.library import CXGate
from qiskit.quantum_info import Pauli

rng = np.random.default_rng(3)


def variante():
    antes = Pauli("".join(rng.choice(list("IXYZ"), 2)))
    despues = antes.evolve(CXGate())
    qc = QuantumCircuit(2)
    qc.append(antes.to_instruction(), [0, 1])
    qc.cx(0, 1)
    qc.append(despues.to_instruction(), [0, 1])
    return antes.to_label(), qc


variantes = [variante() for _ in range(40)]
iguales = sum(Operator(qc).equiv(Operator(CXGate())) for _, qc in variantes)
print("equivalentes a una CX:", iguales, "de 40")
print("Paulis distintas antes:", len({etiqueta for etiqueta, _ in variantes}))
```

```text
equivalentes a una CX: 40 de 40
Paulis distintas antes: 15
```

<details>
<summary>Resultado</summary>

Era la opción 1: las 40 variantes equivalen a la CNOT, y usan 15 Paulis
distintas antes de ella. `Pauli.evolve` calcula la Pauli que hay que poner
después, $P_R = \mathrm{CX}\,P_L\,\mathrm{CX}^\dagger$. Los circuitos son
distintos, pero la operación es la misma: lo que cambia es cómo se reparte el
ruido de la puerta.

</details>

## Activar las opciones

Las primitivas del lado del cliente exponen las dos opciones: puedes activar el
desacoplamiento, elegir su secuencia y pedir twirling de puertas con
`enable_gates`. Este bloque necesita un backend de IBM y credenciales, así que
no corre en local:

```python no-run
from qiskit_ibm_runtime import QiskitRuntimeService
from qiskit_ibm_runtime.executor_estimator import Estimator

backend = QiskitRuntimeService().least_busy(operational=True, simulator=False)
estimator = Estimator(backend)
estimator.options.dynamical_decoupling.enable = True
estimator.options.dynamical_decoupling.sequence_type = "XpXm"
estimator.options.twirling.enable_gates = True
```

**Piensa.** Tu circuito tiene huecos largos en los que varios qubits quedan
inactivos. ¿Qué técnica probarías primero?

<details>
<summary>Respuesta</summary>

El desacoplamiento dinámico, que está pensado para proteger qubits durante las
esperas. Aumentar la optimización del transpilador puede ayudar, pero no llena
las esperas con pulsos; y ZNE extrapola expectativas medidas a varios niveles de
ruido, que es otro mecanismo.

</details>

**Piensa.** Al promediar los circuitos twirleados, ¿qué cambia principalmente?

<details>
<summary>Respuesta</summary>

La estructura del canal de ruido: las variantes conservan la operación ideal y
adaptan cómo se distribuye el error. El objetivo ideal, el ancho del circuito y
el número de qubits no cambian.

</details>

## Tu turno

Tres ejercicios: rellenar los huecos de un circuito con la secuencia XX y
apostar cuántos pulsos se añaden, alargarla a cuatro pulsos X y contar el doble,
y escribir una variante de twirling de la CNOT calculando la Pauli de después.

```sh
rising pull qiskit/5.13
cd 5.13-rellenar-con-xx
rising watch
```

Los otros dos son `qiskit/5.14` y `qiskit/5.15`.

## Para pensar

- Las dos técnicas añaden operaciones que, en el caso ideal, no hacen nada. ¿Por
  qué entonces pueden cambiar el resultado que mides en un QPU?
- ¿En qué circuito de tu proyecto Ising crees que el desacoplamiento dinámico
  empeoraría las cosas? ¿Cómo lo comprobarías?

## Resumen

- El desacoplamiento dinámico inserta secuencias de pulsos en intervalos
  inactivos; los pulsos equivalen a identidad en el caso ideal.
- Ayuda sobre todo cuando hay esperas; en un circuito denso puede no ayudar.
- El twirling usa pares de Paulis para conservar la operación ideal y
  aleatorizar cómo se presenta el ruido.
- Ambas opciones añaden recursos: más `randomizations` y más disparos pueden
  subir el costo. Compara su efecto en tu circuito.

Para seguir por tu cuenta:

- Revisa las opciones de
  [Estimator](https://quantum.cloud.ibm.com/docs/en/guides/estimator-noise-management)
  y
  [Sampler](https://quantum.cloud.ibm.com/docs/en/guides/sampler-noise-management)
  para el backend que planeas usar.
