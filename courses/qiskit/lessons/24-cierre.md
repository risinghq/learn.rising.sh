# Repaso: presupuesto de profundidad

Un repaso corto de la unidad y una pregunta del proyecto Ising: cuántos pasos de
Trotter caben en un presupuesto de profundidad.

Necesitas las lecciones anteriores de esta unidad.

## Las etapas

**Piensa.** Una `cx` actúa sobre dos qubits que el layout colocó lejos uno de
otro en el chip. ¿Qué etapa inserta SWAP para acercarlos: `init`, `layout`,
`routing` o `scheduling`?

<details>
<summary>Respuesta</summary>

El routing: inserta SWAP hasta que los dos qubits son vecinos. `init` solo
reduce las puertas a puertas de uno o dos qubits, `layout` elige dónde empieza
cada qubit y `scheduling` calcula tiempos.

</details>

**Calcula.** El routing inserta 5 SWAP y la base del chip solo tiene `cx` como
puerta de dos qubits. ¿Cuántas `cx` añaden?

<details>
<summary>Respuesta</summary>

15: cada SWAP se traduce a 3 `cx`, así que $5 \times 3 = 15$.

</details>

**Piensa.** Transpilas dos veces el mismo circuito con el nivel 3 y obtienes
profundidades distintas. ¿Qué fijas para repetir el resultado?

<details>
<summary>Respuesta</summary>

`seed_transpiler`: el layout y el routing de Sabre son estocásticos, y la
semilla fija su aleatoriedad.

</details>

## Cuántos pasos caben

Cada paso de Trotter añade profundidad al circuito transpilado, y un chip real
solo aguanta cierta profundidad antes de que el ruido lo estropee todo. La
cadena de espines del proyecto: cada paso aplica una `rzz` entre vecinos y una
`rx` en cada espín.

```python
from qiskit import QuantumCircuit
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_ibm_runtime.fake_provider import FakeFez


def paso(n, J=1.0, h=0.5, dt=0.1):
    qc = QuantumCircuit(n)
    for i in range(n - 1):
        qc.rzz(2 * J * dt, i, i + 1)
    for i in range(n):
        qc.rx(2 * h * dt, i)
    return qc


def trotter(n, pasos):
    qc = QuantumCircuit(n)
    for _ in range(pasos):
        qc.compose(paso(n), inplace=True)
    return qc


pm = generate_preset_pass_manager(3, backend=FakeFez(), seed_transpiler=1)
for pasos in range(1, 11):
    print(pasos, pm.run(trotter(6, pasos)).depth())
```

El primer paso ronda 45 capas y cada paso suma unas 16 transpiladas para una
cadena de 6 espines, así que con un presupuesto de 150 caben unos 7 pasos; el
octavo ya se pasa. Las cifras concretas pueden variar una capa arriba o abajo
según la máquina: el transpilador es heurístico.

## Tu turno

Un ejercicio: escribe la función que dice cuántos pasos caben dentro de un
presupuesto.

```sh
rising pull qiskit/4.25
cd 4.25-pasos-maximos
rising watch
```

## Para pensar

- Con un presupuesto de 150, la cadena de 6 espines admite 7 pasos. ¿Qué esperas
  que pase si cambias `FakeFez` por `FakeSherbrooke`, cuya base y conectividad
  son distintas?
- Si cada paso te cuesta precisión, ¿prefieres más pasos de Trotter con paso
  grande o menos con paso pequeño? ¿Qué lo decide?

## Resumen

- El routing inserta SWAP para acercar qubits que no son vecinos.
- Cada SWAP se traduce a 3 `cx`.
- `seed_transpiler` fija el resultado de un transpilador estocástico.
- La profundidad transpilada decide cuántos pasos de Trotter caben.

Con esto cierras la cuarta unidad; en la siguiente, el ruido.

Para seguir por tu cuenta:

- Repite la cuenta de pasos con `FakeSherbrooke` y compara con `FakeFez`:
  ¿cuántos caben en un presupuesto de 150?
