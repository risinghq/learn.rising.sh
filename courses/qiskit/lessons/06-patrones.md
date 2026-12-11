# Los cuatro pasos de un patrón de Qiskit

Todo programa que corre en un computador cuántico sigue la misma receta, desde
un ejemplo de juguete hasta un experimento a gran escala. Aquí la recorres
completa con un programa que corre en tu computadora.

Necesitas la lección anterior, donde construiste y ejecutaste un estado de Bell.

## Los cuatro pasos

Un patrón de Qiskit tiene cuatro pasos: mapear el problema a circuitos y
operadores, optimizarlos para el hardware, ejecutarlos y posprocesar los
resultados. Cada paso lo cumplen bloques de software, y el patrón corre igual en
tu computadora, en la nube o desplegado con Qiskit Serverless.

Al mapear conviene decidir ya qué resultado quieres. Si necesitas muestras de
bits, usarás Sampler. Si quieres valores esperados de observables, Estimator,
que además ofrece más opciones de mitigación de errores. A veces también
conviene pensar desde ya en cómo se acomodará el problema sobre los qubits del
chip, la red heavy hex de IBM, si la estructura del problema lo permite.

Optimizar transforma los circuitos abstractos para el hardware. El resultado
debe ser un circuito ISA, por la arquitectura del conjunto de instrucciones:
solo usa las puertas base que el chip entiende, y sus puertas de dos qubits
respetan el mapa de acoplamiento. Solo los circuitos ISA se pueden ejecutar en
hardware de IBM. Antes de ejecutar conviene probarlos en un simulador.

Al ejecutar puedes enviar los circuitos en un lote, que permite transpilar en
paralelo, o en una sesión, que sirve para tareas iterativas sin esperar en la
cola cada vez. Aquí también eliges opciones de supresión y mitigación de
errores. La salida depende de la primitiva: Sampler devuelve los bits medidos en
cada disparo, y Estimator devuelve valores esperados de observables.

El posprocesamiento convierte las salidas en la respuesta al problema original.
Puede ser visualizar los resultados, mitigar errores de lectura, marginalizar
las distribuciones para quedarte con unos pocos qubits, o descartar los
resultados que violan una propiedad física del problema, como el número de
partículas o la paridad. Eso se llama postselección.

## El programa completo

Así se ven los cuatro pasos juntos, sobre un backend falso de cinco qubits que
imita al procesador Belem y corre en tu computadora.

Mapear es un circuito de Bell y el observable ZZ más XX:

```python
from qiskit import QuantumCircuit
from qiskit.quantum_info import SparsePauliOp
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_ibm_runtime.fake_provider import FakeBelemV2

qc = QuantumCircuit(2)
qc.h(0)
qc.cx(0, 1)
obs = SparsePauliOp(["ZZ", "XX"])
```

Optimizar usa un pass manager preparado para el backend, que produce el circuito
ISA:

```python
backend = FakeBelemV2()
pm = generate_preset_pass_manager(optimization_level=1, backend=backend)
isa = pm.run(qc)
print(isa.count_ops())
```

```text
OrderedDict({'rz': 2, 'sx': 1, 'cx': 1})
```

La Hadamard y la CNOT quedaron reescritas con las puertas base del chip:
rotaciones Z, raíz de X y una CNOT entre vecinos.

El observable tiene que actuar sobre los qubits físicos donde quedó el circuito.
El circuito ISA recuerda esa asignación en su `layout`, y `apply_layout`
reacomoda el observable con ella:

```python
isa_obs = obs.apply_layout(isa.layout)
print(isa_obs)
```

```text
SparsePauliOp(['IIIZZ', 'IIIXX'],
              coeffs=[1.+0.j, 1.+0.j])
```

El observable creció de dos a cinco qubits, los del chip, con cada letra en el
qubit físico correcto.

## Ejecutar y leer el valor

Ejecutar es una llamada a la primitiva con una lista de PUB: cada uno es una
tupla de circuito ISA y observable adaptado. Posprocesar es leer el valor
esperado, que queda en `data.evs` del primer resultado.

### Antes de ejecutar, apuesta

Para un estado de Bell ideal, ZZ vale 1 y XX vale 1: la suma debería dar
exactamente 2. Pero `FakeBelemV2` incluye un modelo del ruido del procesador
real. ¿Qué crees que imprimirá el programa?

<details>
<summary>Resultado</summary>

Un número cerca de 1,9, no 2. La diferencia es el ruido del modelo, y buena
parte del curso trata de cómo reducirla.

</details>

```python
from qiskit_ibm_runtime.executor_estimator import Estimator

estimator = Estimator(mode=backend, options={"simulator": {"seed_simulator": 7}})
result = estimator.run([(isa, isa_obs)]).result()
print(result[0].data.evs)
```

```text
1.9007890375500187
```

La `seed_simulator` fija el azar del simulador para que la salida se repita.

Sin ruido, el mismo PUB da el valor ideal. `StatevectorEstimator` calcula el
estado exacto en vez de muestrearlo con un modelo de ruido:

```python
from qiskit.primitives import StatevectorEstimator

exacto = StatevectorEstimator().run([(isa, isa_obs)]).result()
print(exacto[0].data.evs)
```

```text
1.9999999999999996
```

**Piensa.** Tomas un circuito y lo reescribes con las puertas base del chip y su
conectividad. ¿En qué paso del patrón ocurre?

<details>
<summary>Respuesta</summary>

En optimizar. Traducir a puertas base y respetar el mapa de acoplamiento es lo
que produce un circuito ISA.

</details>

**Piensa.** Quieres el valor esperado de un observable sobre tu circuito. ¿Qué
primitiva usas?

<details>
<summary>Respuesta</summary>

Estimator. Devuelve valores esperados de observables directamente, y ofrece más
opciones de mitigación. Con Sampler tendrías que reconstruir el valor a partir
de muestras.

</details>

## Tu turno

Tres ejercicios sobre el patrón: convertir un circuito en ISA para el chip de
cinco qubits, corregir un valor esperado que olvida el layout del circuito ISA y
escribir el patrón entero como una función que sirve para cualquier circuito y
cualquier nivel.

```sh
rising pull qiskit/2.1
cd 2.1-isa-belem
rising watch
```

Los otros dos son `qiskit/2.2` y `qiskit/2.3`.

## Para pensar

- ¿Qué pasa si ejecutas el PUB sin `apply_layout` en el observable, cuando el
  transpilador permutó los qubits?
- Los mismos cuatro pasos sirven para un simulador y para un QPU. ¿En qué paso
  crees que cambia más el programa entre uno y otro?

## Resumen

- Todo programa sigue cuatro pasos: mapear, optimizar, ejecutar y posprocesar.
- En hardware de IBM solo se ejecutan circuitos ISA: puertas base y conectividad
  del chip.
- `apply_layout` lleva el observable a los qubits físicos del circuito ISA.
- Sampler da bits; Estimator, valores esperados. `StatevectorEstimator` da el
  valor exacto, sin ruido.

Para seguir por tu cuenta:

- Ejecuta el programa completo con `optimization_level` en 0 y en 3, y compara
  `isa.count_ops()`.
- Cambia el observable a `SparsePauliOp(["ZZ", "XX", "YY"])`. ¿Qué valor ideal
  esperas para el estado de Bell?
- La
  [guía original de IBM](https://quantum.cloud.ibm.com/docs/en/guides/intro-to-patterns).
