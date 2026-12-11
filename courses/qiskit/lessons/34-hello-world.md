# Hola mundo en un procesador cuántico

Vas a ejecutar el primer programa en un procesador cuántico real: un estado de
Bell medido con `Estimator` en lugar de conteos. Todo en esta página corre
también en una copia simulada del procesador, sin cuenta ni clave.

Necesitas saber construir y transpilar un circuito y escribir observables con
`SparsePauliOp`, de las unidades anteriores.

## El servicio

En hardware el acceso es `QiskitRuntimeService`, que usa las credenciales que
guardaste una vez. `least_busy` devuelve el procesador real menos ocupado.

```python no-run
from qiskit_ibm_runtime import QiskitRuntimeService

service = QiskitRuntimeService()
backend = service.least_busy(simulator=False, operational=True)
```

Si te conectas a través de un proxy necesitas `qiskit-ibm-runtime` 0.44 o
superior.

En esta página el backend es `FakeBelemV2`, una copia con ruido de un procesador
real que corre en tu computadora. Cuando tengas cuenta, solo cambia esa línea.

## El programa

Tiene los cuatro pasos de siempre: mapear, optimizar, ejecutar y posprocesar.

```python
from qiskit import QuantumCircuit
from qiskit.quantum_info import SparsePauliOp
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_ibm_runtime.executor_estimator import Estimator
from qiskit_ibm_runtime.fake_provider import FakeBelemV2

# 1. Mapear
qc = QuantumCircuit(2)
qc.h(0)
qc.cx(0, 1)
labels = ["IZ", "IX", "ZI", "XI", "ZZ", "XX"]
observables = [SparsePauliOp(label) for label in labels]

# 2. Optimizar
backend = FakeBelemV2()  # en hardware: service.least_busy(...)
pm = generate_preset_pass_manager(backend=backend, optimization_level=1, seed_transpiler=42)
isa_circuit = pm.run(qc)
mapped = [obs.apply_layout(isa_circuit.layout) for obs in observables]
```

`IZ`, `ZI` y sus primos con `X` miden un solo qubit. `ZZ` es la abreviatura del
producto tensorial $Z \otimes Z$: mide $Z$ en los dos qubits a la vez e informa
de la correlación entre ellos. `apply_layout` reescribe cada observable sobre
los qubits físicos que eligió la transpilación.

```python
# 3. Ejecutar
estimator = Estimator(mode=backend)
estimator.options.resilience_level = 1
estimator.options.default_shots = 5000
estimator.options.simulator.seed_simulator = 7
job = estimator.run([(isa_circuit, mapped)])
```

`resilience_level=1` activa la mitigación de errores de lectura, y
`default_shots` fija los disparos. `run` devuelve un trabajo (`job`); en
hardware, `job.job_id()` guarda su identificador para recuperar el resultado más
tarde, porque el trabajo espera en una cola.

### Antes de leer el resultado, apuesta

Para el estado de Bell, ¿cuánto vale $\langle ZZ \rangle$? ¿Y $\langle IZ
\rangle$, que mide un solo qubit? Recuerda que $Z$ vale $+1$ si el bit sale 0 y
$-1$ si sale 1.

<details>
<summary>Resultado</summary>

Los cuatro observables de un solo qubit dan cero: cada qubit, por separado, es
completamente aleatorio. Pero `XX` y `ZZ` dan casi uno: las correlaciones son
perfectas, salvo por el ruido. Esa es la firma del entrelazamiento.

</details>

```python
# 4. Posprocesar
values = job.result()[0].data.evs
print(dict(zip(labels, values.round(2).tolist())))
```

```text
{'IZ': -0.0, 'IX': 0.02, 'ZI': 0.0, 'XI': 0.02, 'ZZ': 0.96, 'XX': 0.97}
```

## La firma del entrelazamiento

Si el estado está entrelazado, el valor esperado del producto no es el producto
de los valores esperados:

$$\langle Z_1 Z_0 \rangle \neq \langle Z_1 \rangle \langle Z_0 \rangle$$

Aquí el lado izquierdo vale casi 1 y el derecho vale $0 \cdot 0 = 0$. Dos
monedas trucadas que siempre caen igual no pueden dar esto en las dos bases a la
vez.

**Piensa.** Un estado de dos qubits da $\langle Z_0 \rangle = 0$, $\langle Z_1
\rangle = 0$ y $\langle Z_1 Z_0 \rangle = 0$. ¿Está entrelazado?

<details>
<summary>Respuesta</summary>

No hace falta que lo esté: $|{+}{+}\rangle$ da exactamente eso, porque cada
qubit vale $+1$ o $-1$ con la misma probabilidad y de forma independiente. Con
correlación cero, los dos resultados no comparten información.

</details>

## A escala de utilidad

La investigación real usa circuitos de más de cien qubits y miles de puertas. La
guía original repite el experimento con un estado GHZ de 100 qubits y mide
$\langle Z_0 Z_i \rangle$ para $i = 1, \dots, 99$: la correlación del qubit 0
con cada uno de los demás, cada vez más lejos. En un procesador de cinco qubits
puedes ver la versión pequeña:

```python
n = 5
ghz = QuantumCircuit(n)
ghz.h(0)
for i in range(n - 1):
    ghz.cx(i, i + 1)
labels = ["I" * (n - 1 - i) + "Z" + "I" * (i - 1) + "Z" for i in range(1, n)]
ghz_isa = pm.run(ghz)
mapped = [SparsePauliOp(l).apply_layout(ghz_isa.layout) for l in labels]
values = estimator.run([(ghz_isa, mapped)]).result()[0].data.evs
print(dict(zip(labels, values.round(2).tolist())))
```

```text
{'IIIZZ': 0.94, 'IIZIZ': 0.93, 'IZIIZ': 0.91, 'ZIIIZ': 0.9}
```

Cada etiqueta tiene `n` letras: una `Z` en los qubits 0 e `i` y una `I` en los
demás; el qubit 0 es la letra de más a la derecha. Idealmente todas las
correlaciones valen 1; aquí ya se ve que decaen con la distancia.

En el hardware, a 100 qubits, decaen con la distancia: el ruido se acumula a lo
largo de la cadena de CNOT, y $\langle Z_0 Z_{99} \rangle$ sale mucho menor que
$\langle Z_0 Z_1 \rangle$. La guía lo ejecuta con
`dynamical_decoupling.enable = True` y `sequence_type = "XY4"`, que protege a
los qubits mientras esperan.

## Tu turno

Tres ejercicios sobre este primer programa: reproducir el estado de Bell con sus
seis observables, subir los disparos hasta que el error estándar de $\langle ZZ
\rangle$ baje de $0{,}004$, y medir las correlaciones de un GHZ de dos a cinco
qubits.

```sh
rising pull qiskit/6.1
cd 6.1-bell-seis-observables
rising watch
```

Los otros dos son `qiskit/6.2` y `qiskit/6.3`.

## Tu proyecto: hito V

Es tu primera ejecución en un procesador real, con un presupuesto de como máximo
un minuto de QPU. El proyecto mide la magnetización media de la cadena de
espines:

$$M(t) = \frac{1}{N} \sum_i \langle Z_i \rangle$$

Antes de enviar nada, estimas el tiempo de QPU que costará: cada disparo dura el
circuito más la espera entre repeticiones. La práctica corre en un procesador
falso y un interruptor, bien marcado, permite enviar el mismo trabajo a hardware
real solo si la estimación cabe en el presupuesto. Los ejercicios `qiskit/6.4`,
`qiskit/6.5` y `qiskit/6.6` escriben la referencia ideal, la estimación de uso y
la ejecución con `Estimator`.

## Para pensar

- Un número sin su incertidumbre es solo la mitad del resultado. ¿Qué añade
  `stds` al valor esperado que no te dan los conteos de un `Sampler`?
- Las correlaciones $\langle Z_0 Z_i \rangle$ decaen con la distancia en el GHZ.
  ¿Qué es peor para tu proyecto: más qubits o más pasos de Trotter?

## Resumen

- `service.least_busy(simulator=False, operational=True)` elige un procesador
  real; `FakeBelemV2` es su copia local con ruido.
- El programa sigue cuatro pasos: mapear, optimizar, ejecutar, posprocesar.
- `Estimator` con `resilience_level` y `default_shots` ejecuta el trabajo;
  `data.evs` trae los valores esperados.
- Bell: $\langle X \rangle = \langle Z \rangle = 0$ por qubit, pero $\langle XX
  \rangle = \langle ZZ \rangle \approx 1$.
- A gran escala el ruido hace decaer $\langle Z_0 Z_i \rangle$ con la distancia.

Para seguir por tu cuenta:

- Repite el GHZ de 5 qubits y grafica $\langle Z_0 Z_i \rangle$ frente a $i$.
- Con una cuenta, cambia el backend por `service.least_busy(...)` y manda el
  trabajo a un QPU de verdad.
- La
  [guía original de IBM](https://quantum.cloud.ibm.com/docs/en/guides/hello-world).
