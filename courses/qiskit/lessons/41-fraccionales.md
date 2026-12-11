# Puertas fraccionales

Los procesadores Heron ejecutan dos rotaciones directamente, sin descomponerlas:
`rx` con cualquier ángulo y `rzz` con ángulos entre 0 y π/2. Vas a ver cuándo
convienen, cómo se activan y con qué no se combinan.

Necesitas saber transpilar un circuito para un backend, de las unidades
anteriores.

## Rotaciones directas

Las puertas base de IBM han sido `cz`, `x`, `rz`, `sx` e identidad. Con ellas,
una `rx` de un ángulo cualquiera necesita varias `rz` y `sx`, y una `rzz`
necesita dos `cz` y varias puertas de un qubit.

Las puertas fraccionales ejecutan esas rotaciones directamente:

- $R_X(\theta)$ con cualquier ángulo.
- $R_{ZZ}(\theta)$ con $0 < \theta \leq \pi/2$.

Ejecutarlas directamente reduce hasta la mitad la duración y el error de las
rotaciones de un qubit, y evita descomponer las `rzz` en `cz`.

## Activarlas

Aunque `rx` y `rzz` están en la biblioteca estándar de Qiskit, solo se ejecutan
directamente en ciertos procesadores, y hay que pedir el backend con
`use_fractional_gates=True`. Así el `Target` las incluye y el transpilador puede
usarlas.

```python no-run
backend = service.backend("ibm_kingston", use_fractional_gates=True)
service.backends(use_fractional_gates=True)
service.least_busy(use_fractional_gates=True)  # desde la 0.48
```

Los backends falsos las traen desactivadas; se activan refrescando su
configuración con el servicio,
`fake_backend.refresh(service=service, use_fractional_gates=True)`. Un detalle:
el error que reporta el `Target` para las fraccionales es una copia del de la
puerta convencional equivalente, porque todavía no se miden por separado.

## Ejemplo: una cadena de Ising

La guía simula la dinámica de una cadena de Ising: capas de `rx` seguidas de
capas de `rzz` entre vecinos, tres pasos de tiempo y cinco qubits. Cada paso
aplica cuatro `rzz`, una por par de vecinos, y sin puertas fraccionales cada
`rzz` se descompone en dos `cz`.

### Antes de transpilar, apuesta

Doce `rzz` en total y dos `cz` por cada una. ¿Cuántas `cz` crees que necesitará
el backend convencional?

<details>
<summary>Resultado</summary>

Veinticuatro, y casi nueve microsegundos de duración. Con puertas fraccionales:
doce `rzz`, ninguna `cz` y $1{,}2$ microsegundos, unas siete veces más corto.

</details>

```python
from qiskit import QuantumCircuit
from qiskit.providers.fake_provider import GenericBackendV2
from qiskit.transpiler import generate_preset_pass_manager

n, steps = 5, 3
ising = QuantumCircuit(n)
for _ in range(steps):
    for q in range(n):
        ising.rx(0.1, q)
    for q in range(1, n - 1, 2):
        ising.rzz(0.1, q, q + 1)
    for q in range(0, n - 1, 2):
        ising.rzz(0.1, q, q + 1)
    ising.barrier()

conventional = GenericBackendV2(n, basis_gates=["cz", "rz", "sx", "x"], seed=1)
fractional = GenericBackendV2(n, basis_gates=["cz", "rz", "sx", "x", "rx", "rzz"], seed=1)
for name, backend in (("convencional", conventional), ("fraccional", fractional)):
    isa = generate_preset_pass_manager(3, backend=backend, scheduling_method="alap").run(ising)
    print(
        name,
        isa.count_ops().get("cz", 0),
        isa.count_ops().get("rzz", 0),
        round(isa.estimate_duration(backend.target, unit="s") * 1e6, 2),
        "µs",
    )
```

```text
convencional 24 0 8.98 µs
fraccional 0 12 1.24 µs
```

## Restricción de ángulos

La `rzz` solo admite ángulos en $(0, \pi/2]$. Si tu circuito lleva una fuera de
ese rango, el transpilador normalmente la corrige con una transformación
equivalente, mediante el pase `FoldRzzAngle`.

¿Dónde conviene usarlas? En circuitos con muchas rotaciones de uno o dos qubits
que no son múltiplos de π/2: ansatz variacionales y simulación de evolución
temporal.

## Cuándo no usarlas

Las puertas fraccionales son experimentales: el comportamiento de la opción
puede cambiar. El transpilador aún aprovecha poco la `rzz` en sus
optimizaciones, así que tendrás que cuidar más el diseño del circuito. Y no se
combinan con todas las técnicas:

| Con puertas fraccionales      | ¿Compatible? |
| ----------------------------- | ------------ |
| twirling de puertas           | no           |
| TREX (twirling de mediciones) | sí           |
| PEC                           | no           |
| ZNE con PEA                   | no           |

## Adiós a Qiskit Pulse

Con la llegada de las puertas fraccionales, IBM retiró el control a nivel de
pulsos de sus procesadores, y el módulo `qiskit.pulse` se eliminó en Qiskit 2.0.
El uso más común de los pulsos era justamente construir rotaciones de uno y dos
qubits más eficientes, modificando los pulsos ECR o RX, y eso ahora lo cubren
las fraccionales. Para todo lo demás (modelar la física del dispositivo, simular
programas de pulsos u optimizarlos) está el paquete Qiskit Dynamics, del
ecosistema.

**Piensa.** Quieres ejecutar un VQE con muchas `rx` y `rzz` y mitigarlo con PEC.
¿Activas las puertas fraccionales?

<details>
<summary>Respuesta</summary>

No: PEC es incompatible con las puertas fraccionales. Eliges entre el circuito
más corto que dan las fraccionales y la mitigación que da PEC; con las dos no
puedes.

</details>

## Tu turno

Tres ejercicios: medir cuántas `cz` y `rzz` aparecen al transpilar la cadena
para los dos tipos de backend, probar un ángulo especial que acorte la
descomposición convencional y escribir la cadena de Ising parametrizable.

```sh
rising pull qiskit/6.25
cd 6.25-compara-cadena
rising watch
```

Los otros dos son `qiskit/6.26` y `qiskit/6.27`.

## Para pensar

- Una puerta más expresiva también cambia lo que el transpilador puede
  optimizar. ¿Qué darías por revisado antes de confiar en un circuito con
  fraccionales?
- Las fraccionales sustituyen el trabajo que antes se hacía con pulsos. ¿Qué se
  pierde cuando un nivel de control tan bajo desaparece?

## Resumen

- Heron ejecuta $R_X(\theta)$ con cualquier ángulo y $R_{ZZ}(\theta)$ con $0 <
  \theta \leq \pi/2$.
- Se activan pidiendo el backend con `use_fractional_gates=True`.
- Menos puertas y menor duración en circuitos con muchas rotaciones arbitrarias.
- Experimentales: sin twirling de puertas, PEC ni PEA; el transpilador aún las
  optimiza poco. Reemplazan a Qiskit Pulse, retirado en Qiskit 2.0.

Para seguir por tu cuenta:

- Repite la cadena de Ising con 10 qubits y 6 pasos y compara la profundidad en
  ambos backends.
- Transpila una `rzz` con ángulo $3\pi/4$ para el backend fraccional y mira cómo
  `FoldRzzAngle` la reescribe.
- Guías originales:
  [fractional-gates](https://quantum.cloud.ibm.com/docs/en/guides/fractional-gates)
  y
  [pulse-migration](https://quantum.cloud.ibm.com/docs/en/guides/pulse-migration).
