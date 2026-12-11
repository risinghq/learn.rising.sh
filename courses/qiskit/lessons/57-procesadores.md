# Los procesadores de IBM

Los procesadores de IBM se nombran por familia y revisión. Esta página muestra
cómo listarlos, cómo leer sus propiedades, las que no cambian y las que cambian
con cada calibración, y cómo se mantienen estables.

Todo corre sobre el backend falso `FakeFez`, así que no necesitas cuenta, solo
`rising` con su extra `web`.

## Familias y revisiones

La familia, un nombre de ave, indica el tamaño y la conectividad; la revisión,
mejoras de diseño dentro de la familia:

| Familia   | Topología               | Revisiones                                             |
| --------- | ----------------------- | ------------------------------------------------------ |
| Nighthawk | cuadrícula · 120 qubits | r1 (dic 2025) · r2 (sep 2026, reset rápido)            |
| Heron     | heavy hex · 156 qubits  | r1 (133 q) · r2 (2024) · r3 (2025)                     |
| Retiradas | varias                  | Canary · Falcon · Egret · Hummingbird · Osprey · Eagle |

La revisión 2 de Nighthawk añade un reset rápido en cada qubit, que aumenta
mucho los circuitos por segundo. Las revisiones 2 y 3 de Heron tienen
acopladores ajustables y cableado flexible de alta densidad; la 3 mejoró
coherencia, fidelidad y lectura.

## Listar backends

Los procesadores se llaman `ibm_` seguido del nombre de una ciudad, que no
indica dónde está el equipo. Desde el servicio:

```python no-run
service.backends(simulator=False, operational=True, min_num_qubits=100)
service.backend("ibm_fez")
service.least_busy(operational=True, min_num_qubits=100)
```

`backends` lista los disponibles para ti, con filtros como `simulator`,
`operational` o `min_num_qubits`. `backend` devuelve uno por su nombre y
`least_busy`, el que tiene menos trabajos en cola. También se ven en la página
Compute resources de la plataforma.

### Antes de mirar, apuesta

En un procesador, no todas las operaciones duran lo mismo. Una puerta de dos
qubits, la CZ, es de lo más rápido que hace; medir un qubit es más lento, porque
hay que leer la señal. Vamos a consultar Fez. Antes, apuesta: ¿cuántas veces más
dura una medición que una CZ?

<details>
<summary>Resultado</summary>

Unas 20 veces: medir dura $1{,}56\,\mu s$ y la CZ, $84\,ns$; la razón es
$18{,}5$.

</details>

## Información estática

Hay información que casi no cambia: nombre, número de qubits, tipo de procesador
y versión. Con el backend falso Fez lo vemos sin cuenta:

```python
from qiskit_ibm_runtime.fake_provider import FakeFez

backend = FakeFez()
print(backend.name, backend.num_qubits, backend.processor_type)
print(backend.qubit_properties(1))
print(backend.target["measure"][(0,)])
arista = next(iter(backend.target["cz"]))
print(arista, backend.target["cz"][arista])
```

```text
fake_fez 156 {'family': 'Heron', 'revision': '2'}
QubitProperties(t1=0.0002557051713972407, t2=0.000302790873822133, frequency=None)
InstructionProperties(duration=1.56e-06, error=0.011474609375)
(0, 1) InstructionProperties(duration=8.4e-08, error=0.0101566715843735)
```

156 qubits, familia Heron, revisión 2. Y las dos últimas líneas son la respuesta
a tu apuesta: medir dura $1{,}56\,\mu s$ y la CZ, $84\,ns$, unas $18{,}5$ veces
menos.

La **versión** del procesador tiene la forma mayor.menor.revisión. Un circuito
compilado para una versión siempre corre en ella; si cambia solo la revisión,
sigue corriendo; si cambia la mayor o la menor, ya no está garantizado:

| Cambia…  | Por ejemplo                                                  |
| -------- | ------------------------------------------------------------ |
| mayor    | cambios de muestra, electrónica, traslado                    |
| menor    | ciclos de enfriamiento, quitar una puerta, invertir una CNOT |
| revisión | software, calibraciones manuales                             |

Y `supported_instructions` lista las instrucciones nativas: `cz`, `id`, `delay`,
`measure`, `reset`, `rz`, `sx`, `x`, más `if_else`, `for_loop` y `switch_case`
para el control de flujo.

## Propiedades que cambian

Otras propiedades cambian con cada calibración:

- **$T_1$**: cuánto tarda, en promedio, un qubit en decaer de 1 a 0. En Fez, el
  qubit 1 tiene unos 256 microsegundos.
- **$T_2$**: cuánto mantiene la coherencia de fase de una superposición, medido
  con un eco de Hahn.
- **Error de lectura**: la media de dos probabilidades, medir 0 habiendo
  preparado 1, y medir 1 habiendo preparado 0.
- **Errores y duraciones de cada instrucción**: están en el `Target`. Medir el
  qubit 0 dura $1{,}56\,\mu s$ con un $1{,}1$% de error; una CZ, $84\,ns$ y un
  $1$%.
- **Métricas globales**: el error de dos qubits por capas (EPLG) en una cadena
  de 100 qubits, los circuitos por segundo y CLOPS, capas por segundo.

| Propiedad                            | Dónde                           |
| ------------------------------------ | ------------------------------- |
| $T_1$, $T_2$                         | `backend.qubit_properties(q)`   |
| error de lectura                     | `properties().readout_error(q)` |
| error y duración de puertas          | `backend.target["cz"][(a, b)]`  |
| EPLG · CLOPS · circuitos por segundo | página del procesador           |
| estado y cola                        | `backend.status().pending_jobs` |

**Piensa.** Compilaste un circuito para la versión 1.3.37 de un QPU. Ahora el
QPU está en la versión 1.3.40. ¿Tu circuito sigue garantizado?

<details>
<summary>Respuesta</summary>

Sí: solo cambió la revisión, que no rompe circuitos compilados. La menor sigue
siendo 3 y la mayor, 1.

</details>

## Monitoreo, calibración y benchmarking

Tres procesos mantienen estable un procesador:

1. **Monitoreo**: aproximadamente cada hora, trabajos breves intercalados entre
   los de los usuarios revisan parámetros de lectura, puertas y actividad de
   defectos TLS, y pruebas globales como estados de Bell.
2. **Calibración**: cuando algo se desvía, se lanzan calibraciones solo de esos
   qubits o puertas, a lo largo del día. Una calibración no puede correr durante
   un trabajo o una sesión: en sesiones largas, el equipo puede perder
   estabilidad.
3. **Benchmarking**: cada día se miden las métricas que ves en Qiskit, con
   benchmarking aleatorizado, tiempos de coherencia, lectura y fidelidad por
   capas.

Ojo: dos trabajos enviados a la vez pueden correr con calibraciones distintas.

## Inicialización de qubits

Antes de cada disparo, el QPU reinicia los qubits a cero; lo controla la opción
`init_qubits`. Como el reset no es perfecto, además se espera un tiempo entre
circuitos: el `rep_delay`. En la mayoría de los backends vale 250 microsegundos
y se puede cambiar dentro de `rep_delay_range`:

```python
print(backend.default_rep_delay, backend.rep_delay_range)
```

```text
0.00025 [0.0, 0.0005]
```

```python no-run
sampler.options.execution.rep_delay = 0.0005
sampler.options.execution.init_qubits = True
```

Bajarlo reduce el tiempo total de QPU, pero aumenta el error de preparación. Si
pones `rep_delay` en cero y desactivas `init_qubits`, los circuitos se
encadenan: cada disparo empieza en el estado final del anterior. Y no hay
garantía sobre el orden en que se ejecutan los circuitos de distintos PUBs.

**Piensa.** Quieres terminar antes y bajas `rep_delay` al mínimo. ¿Qué precio
pagas?

<details>
<summary>Respuesta</summary>

Más error de preparación del estado inicial: con menos espera, el reset tiene
menos tiempo para dejar el qubit en $|0\rangle$. Afecta a la preparación, no a
las puertas.

</details>

## Procesadores retirados

Los procesadores se retiran con el tiempo:

| QPU            | Qubits | Retiro     |
| -------------- | ------ | ---------- |
| ibm_strasbourg | 127    | 2026-04-27 |
| ibm_brussels   | 127    | 2026-04-27 |
| ibm_torino     | 133    | 2026-04-01 |
| ibm_sherbrooke | 127    | 2025-07-31 |

Sus backends falsos siguen disponibles para practicar. Y tus trabajos en
procesadores retirados no se pierden: `service.job` con el identificador, o
`service.jobs` filtrando por el nombre del backend, los recuperan:

```python no-run
job = service.job("<id>")
jobs = service.jobs(backend_name="ibm_sherbrooke")
```

## Tu turno

Ahora lees las propiedades y eliges qubits con ellas. El primer ejercicio
compara la duración de medir con la de una `cz`:

```sh
rising pull qiskit/8.19
cd 8.19-razon-medicion
rising watch
```

Los otros dos son `qiskit/8.20` (`8.20-mejor-t1`, el qubit con mayor $T_1$) y
`qiskit/8.21` (`8.21-mejor-cadena`, una cadena de qubits acoplados con el menor
error total de `cz`).

## Para pensar

- Para tu cadena de espines, ¿qué pesa más al elegir los qubits: el error de las
  `cz`, el de lectura o el $T_1$? Justifica.
- Los datos de calibración cambian cada día. ¿Qué harías para que tu experimento
  sea comparable entre dos días?

## Resumen

- Familias: Nighthawk (cuadrícula, 120 qubits) y Heron (156, heavy hex), con
  revisiones r1, r2, r3.
- Estático: nombre, versión X.Y.Z, qubits, `processor_type`,
  `supported_instructions`.
- Dinámico: $T_1$, $T_2$, errores de lectura y de puertas, EPLG, CLOPS; todo en
  `qubit_properties` y `target`.
- Monitoreo cada hora, calibraciones según deriva y benchmarking diario;
  `rep_delay` intercambia tiempo por calidad de preparación.

Para seguir por tu cuenta:

- Con `FakeFez`, encuentra el qubit con mayor $T_1$ y la arista CZ con menor
  error.
- Compara en la página
  [Compute resources](https://quantum.cloud.ibm.com/computers) el EPLG de un
  Nighthawk y de un Heron.
- Guías originales:
  [processor-types](https://quantum.cloud.ibm.com/docs/en/guides/processor-types)
  ·
  [qpu-information](https://quantum.cloud.ibm.com/docs/en/guides/qpu-information)
  ·
  [calibration-jobs](https://quantum.cloud.ibm.com/docs/en/guides/calibration-jobs)
  ·
  [repetition-rate-execution](https://quantum.cloud.ibm.com/docs/en/guides/repetition-rate-execution)
  · [retired-qpus](https://quantum.cloud.ibm.com/docs/en/guides/retired-qpus).
