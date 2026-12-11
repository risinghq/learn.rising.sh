# Modo de prueba local y backends falsos

El modo de prueba local permite probar programas escritos para IBM Quantum en tu
computadora, antes de enviarlos a hardware real. Cuando funcionan, solo cambias
el backend.

Necesitas la lección anterior: los modelos de ruido de Aer.

## Backends falsos y AerSimulator

Hay dos caminos:

- Los **backends falsos**, de `qiskit_ibm_runtime.fake_provider`, imitan
  procesadores reales con instantáneas: mapa de acoplamiento, puertas base y
  propiedades de los qubits, incluido su ruido.
- Un **`AerSimulator`**, más rápido y flexible, con modelos de ruido propios.

Conviene tener Qiskit Aer instalado: los backends falsos lo usan por debajo, y
ya viene con `rising`.

## Con un backend falso

Desde `qiskit-ibm-runtime` 0.50, `Sampler` y `Estimator` son primitivas del lado
del cliente: viven en los módulos `executor_sampler` y `executor_estimator`. El
backend falso se pasa como `mode`, y una semilla en las opciones del simulador
da resultados reproducibles.

```python
from qiskit.circuit import QuantumCircuit
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_ibm_runtime.executor_sampler import Sampler
from qiskit_ibm_runtime.fake_provider import FakeManilaV2

qc = QuantumCircuit(2)
qc.h(0)
qc.cx(0, 1)
qc.measure_all()
fake_manila = FakeManilaV2()
isa_qc = generate_preset_pass_manager(backend=fake_manila, optimization_level=1).run(qc)
sampler = Sampler(mode=fake_manila, options={"simulator": {"seed_simulator": 42}})
print(sampler.run([isa_qc]).result()[0].data.meas.get_counts())
```

```text
{'11': 1934, '00': 1904, '10': 138, '01': 120}
```

Por el ruido aparecen algunos `01` y `10`: `FakeManilaV2` reproduce un
procesador real de cinco qubits. Y fíjate: por defecto se usan 4096 disparos.

## Con AerSimulator

Con `AerSimulator` es igual: el programa no cambia, solo el backend. Se puede
usar la sintaxis de sesión, aunque en modo local se ignora, porque no hay
sesiones en tu computadora.

Para simular con el ruido de un dispositivo real, `AerSimulator.from_backend`
construye un simulador con su modelo de ruido. Ojo: ese modelo solo incluye
algunos tipos de ruido, así que suele ser menos severo que el hardware.

```python
from qiskit_aer import AerSimulator
from qiskit_ibm_runtime import Session

aer_sim = AerSimulator()
isa_qc = generate_preset_pass_manager(backend=aer_sim, optimization_level=1).run(qc)
with Session(backend=aer_sim) as session:  # se ignora en local
    result = Sampler(mode=session).run([isa_qc]).result()

noisy_sim = AerSimulator.from_backend(fake_manila)  # o un backend real
```

## Métodos de simulación

`AerSimulator` tiene varios métodos, elegidos con `method=`:

| Método                                   | Para                                        |
| ---------------------------------------- | ------------------------------------------- |
| `automatic`                              | elegir según circuito y ruido (por defecto) |
| `statevector`                            | ideal; con ruido, trayectorias por disparo  |
| `density_matrix`                         | circuitos ruidosos                          |
| `stabilizer` · `extended_stabilizer`     | Clifford · Clifford + pocas T               |
| `matrix_product_state`                   | poco entrelazamiento, muchos qubits         |
| `unitary` · `superop` · `tensor_network` | matriz del circuito · canal · GPU           |

### Antes de mitigar, apuesta

Con las primitivas del lado del cliente, la supresión y la mitigación de errores
ocurren en tu computadora. Con las primitivas antiguas del servidor, esas
opciones no tenían efecto en modo local.

Probemos la mitigación de errores de lectura con `Estimator` sobre `FakeManila`.
El estado de Bell ideal daría $\langle ZZ\rangle = 1$. ¿Qué valores esperas?

1. 1,0 en ambos casos: el simulador es exacto.
2. Sin mitigar, cerca de 0,87; mitigado, más cerca de 1.
3. Sin mitigar, cerca de 0,99; mitigado, cerca de 0,87.
4. Ambos cerca de 0,5.

```python
from qiskit.quantum_info import SparsePauliOp
from qiskit_ibm_runtime.executor_estimator import Estimator

bell = QuantumCircuit(2)
bell.h(0)
bell.cx(0, 1)
isa = generate_preset_pass_manager(backend=fake_manila, optimization_level=1).run(bell)
obs = SparsePauliOp("ZZ").apply_layout(isa.layout)
for mitigation in (False, True):
    estimator = Estimator(mode=fake_manila, options={"simulator": {"seed_simulator": 42}})
    estimator.options.resilience.measure_mitigation = mitigation
    print(mitigation, estimator.run([(isa, obs)]).result()[0].data.evs)
```

```text
False 0.8642578125
True 0.9817262725501472
```

<details>
<summary>Resultado</summary>

Era la opción 2: sin mitigación sale 0,864, y con `measure_mitigation` sube a
0,982. La mitigación añade memoria y tiempo: para que las pruebas locales sigan
siendo manejables, usa backends pequeños, simuladores sin ruido o simulación de
Clifford.

</details>

## Adiós a los simuladores en la nube

IBM retiró sus simuladores en la nube el 15 de mayo de 2024. Las razones: la
simulación general deja de servir alrededor de 50 qubits, incluso en
supercomputadoras, y ningún modelo de ruido captura toda la dinámica de un QPU
real.

Trabajar con hardware enseña a usar mitigación y supresión, y a adaptar
algoritmos al dispositivo. Los simuladores siguen siendo útiles para desarrollar
y probar, y en tu computadora rinden bien. La recomendación: simula en local,
ejecuta en hardware.

|            | Backends falsos        | `AerSimulator`          | Clifford              |
| ---------- | ---------------------- | ----------------------- | --------------------- |
| Propósito  | imitar un QPU concreto | uso general, rápido     | circuitos de Clifford |
| Ruido      | el de la instantánea   | propio o de calibración | ideal (o de Pauli)    |
| Tamaño     | el del QPU imitado     | mayor                   | cientos de qubits     |
| Uso típico | probar transpilación   | desarrollo general      | corrección de errores |

**Piensa.** Quieres comprobar cómo transpila y cuánto ruido sufre tu circuito en
un QPU concreto de IBM, sin gastar tiempo de hardware. ¿Qué usas?

<details>
<summary>Respuesta</summary>

Un backend falso de ese QPU: reproduce el mapa de acoplamiento, las puertas base
y el ruido de la instantánea. `AerSimulator(method="stabilizer")` no imita un
QPU concreto, y `StatevectorSampler` es ideal, sin mapa ni ruido.

</details>

**Piensa.** Con `qiskit-ibm-runtime` 0.50 o posterior, activas
`measure_mitigation` en un `Estimator` con un backend falso. ¿Tiene efecto?

<details>
<summary>Respuesta</summary>

Sí: las primitivas del lado del cliente la aplican localmente. Que solo el
servidor la aplicara era así con las primitivas antiguas, anteriores a la 0.50.

</details>

## Tu turno

Tres ejercicios: apostar cuántos disparos hace por defecto el `Sampler` sobre un
backend falso y ejecutar un estado de Bell, cambiar el backend por un
`AerSimulator` ideal sin tocar el resto del programa, y completar una función
que estima $\langle ZZ\rangle$ con y sin mitigación.

```sh
rising pull qiskit/5.4
cd 5.4-bell-fake
rising watch
```

Los otros dos son `qiskit/5.5` y `qiskit/5.6`.

## Tu proyecto: hito IV

El hito cuatro responde la pregunta de la cadena de espines con simuladores:
cómo evoluciona la magnetización tras encender el campo, comparando la curva
exacta con una simulación de Aer con ruido:

$$M(t) = \frac{1}{N} \sum_i \langle Z_i \rangle$$

Primero recalculas lo que ya tienes, el Hamiltoniano, el circuito de Trotter y
el observable, y completas la curva exacta. Después añades ruido despolarizante
a las CX y simulas con Aer. Por último escribes una función que dice hasta qué
instante te puedes fiar de la simulación ruidosa: ese instante te dirá cuántos
pasos pedirle al QPU cuando llegues al hardware.

Los ejercicios `qiskit/5.7`, `qiskit/5.8` y `qiskit/5.9` escriben la curva
exacta, el modelo de ruido y el tiempo de validez.

## Para pensar

- Con tus palabras: ¿por qué IBM recomienda simular en local y ejecutar en
  hardware, si un simulador con ruido ya se parece al QPU?
- En el hito IV usaste un ruido despolarizante simple. ¿Qué crees que le falta
  frente al backend falso de un QPU real, y cómo lo comprobarías?

## Resumen

- En modo local pasas un backend falso o un `AerSimulator` como `mode`.
- Los backends falsos imitan QPUs reales: mapa, puertas base y ruido de la
  instantánea.
- Desde `qiskit-ibm-runtime` 0.50 la mitigación del lado del cliente también se
  prueba en local.
- Los simuladores en la nube se retiraron el 15 de mayo de 2024: simula en
  local, ejecuta en hardware.

Para seguir por tu cuenta:

- Repite la prueba de mitigación con `FakeBelemV2` y un GHZ de 5 qubits midiendo
  $\langle Z_0 Z_4 \rangle$.
- Prueba `AerSimulator(method="matrix_product_state")` con un GHZ de 60 qubits.
- Guías originales:
  [local-testing-mode](https://quantum.cloud.ibm.com/docs/en/guides/local-testing-mode),
  [local-simulators](https://quantum.cloud.ibm.com/docs/en/guides/local-simulators).
