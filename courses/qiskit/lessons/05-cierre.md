# Repaso: de Bell a Ising

Cierra la unidad con tres preguntas rápidas y el primer paso del proyecto: el
circuito de un paso de Trotter para dos espines.

Necesitas lo de las cuatro lecciones anteriores.

## Repaso

**Piensa.** Mides el circuito GHZ de tres qubits, con una H y dos CNOT, muchas
veces. ¿Cuántas cadenas de bits distintas aparecen?

<details>
<summary>Respuesta</summary>

Dos: `000` y `111`. Las dos CNOT copian el valor del qubit 0 en los otros dos,
así que los tres coinciden siempre.

</details>

**Piensa.** Quieres el valor esperado de $Z_0Z_1$ en el estado de Bell. ¿Qué
primitiva usas?

<details>
<summary>Respuesta</summary>

`Estimator`, que devuelve el valor esperado de un observable directamente. Con
`Sampler` tendrías que reconstruirlo a partir de las cadenas de bits.

</details>

**Piensa.** Pones una X en los qubits 0 y 2 de un circuito de tres y mides todo.
¿Qué cadena devuelve Qiskit?

<details>
<summary>Respuesta</summary>

`'101'`: los bits 0 y 2 valen 1, y el bit 0 se escribe a la derecha.

</details>

## El paso de Trotter

A lo largo del curso simulas una cadena de espines con el modelo de Ising en
campo transversal. Para dos espines el Hamiltoniano es

$$H = J\,Z_0Z_1 + h\,(X_0 + X_1)$$

donde $J$ es el acoplamiento y $h$ el campo. Un paso de tiempo aplica cada
término por separado:

$$U \approx e^{-iJ\,dt\,Z_0Z_1}\; e^{-ih\,dt\,X_0}\; e^{-ih\,dt\,X_1}$$

Las puertas que necesitas ya existen: `rzz(θ, a, b)` aplica
$e^{-i\frac{\theta}{2}Z_aZ_b}$ y `rx(θ, q)` aplica $e^{-i\frac{\theta}{2}X_q}$.
El ángulo que escribes es el doble del coeficiente: el término $J\,dt$ pide
`rzz(2*J*dt, 0, 1)` y cada $h\,dt$ pide `rx(2*h*dt, q)`.

Este paso usa las dos ideas de la unidad: componer un circuito pieza a pieza y
dejar los ángulos como parámetros si vas a variar `dt`.

## Todo programa sigue cuatro pasos

La misma forma se repite en todo programa cuántico: mapear el problema a
circuitos y observables, optimizar el circuito para el dispositivo, ejecutarlo y
posprocesar los resultados. Optimizar produce un circuito ISA: solo puertas base
y pares de qubits que el chip permite, lo único que el hardware acepta. La
Unidad 2 desarrolla este patrón.

**Piensa.** Tienes un circuito abstracto con una Hadamard y una CNOT y quieres
que el chip lo ejecute. ¿En qué paso lo adaptas a sus puertas y su conectividad?

<details>
<summary>Respuesta</summary>

En optimizar, que produce el circuito ISA. Ejecutar recibe un circuito que ya
debe ser ISA.

</details>

## Tu turno

Un ejercicio: escribe `paso_trotter(J, h, dt)`, el paso de Trotter para dos
espines.

```sh
rising pull qiskit/1.17
cd 1.17-paso-trotter
rising watch
```

## Para pensar

- ¿Por qué `rzz(2*J*dt, 0, 1)` y no `rzz(J*dt, 0, 1)`? Explícalo con la
  definición de la puerta.
- Un paso de Trotter aplica cada término por separado. ¿Qué error crees que
  introduce respecto a aplicar $e^{-iH\,dt}$ de una vez?

## Resumen

- En un GHZ los qubits coinciden siempre: solo salen `000` y `111`.
- `Sampler` devuelve cadenas de bits; `Estimator`, valores esperados.
- Todo programa sigue cuatro pasos: mapear, optimizar, ejecutar y posprocesar.
- Un paso de Trotter aplica `rzz` y después `rx` en cada espín, con ángulos
  $2J\,dt$ y $2h\,dt$.

Para seguir por tu cuenta:

- Ejecuta tu `paso_trotter(1.0, 0.5, 0.1)` con `Statevector` y compara el estado
  resultante con la evolución exacta de $H$.
