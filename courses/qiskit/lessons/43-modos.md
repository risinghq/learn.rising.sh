# Modos de ejecución: job, batch y session

Una sola petición, varios trabajos a la vez o una ventana dedicada: los modos de
ejecución deciden cómo se programan tus trabajos en el procesador. Vas a
aprender a elegir entre ellos y a abrir y cerrar lotes y sesiones.

Necesitas conocer `Sampler`, `Estimator` y la opción `mode`, de las lecciones
anteriores.

## Los tres modos

| Modo    | Qué es                                  | Acceso                                    |
| ------- | --------------------------------------- | ----------------------------------------- |
| job     | una petición · `mode=backend`           | compartido                                |
| batch   | trabajos independientes, todos a la vez | compartido · preprocesamiento en paralelo |
| session | ventana dedicada · iterativo            | **exclusivo** · sin calibraciones         |

- **Job**: una sola petición a una primitiva, sin gestor de contexto.
- **Batch**: varios trabajos independientes enviados a la vez. El sistema
  paraleliza su preprocesamiento clásico y ejecuta las partes cuánticas
  seguidas. No garantiza el orden ni da acceso exclusivo.
- **Session**: una ventana dedicada para cargas de varios trabajos. Durante ella
  tienes el equipo en exclusiva; ni siquiera corren calibraciones.

En lotes y sesiones, el primer trabajo hace la cola normal: con un solo trabajo
no ganas nada. Y el plan Open no admite sesiones.

## Tiempos de vida

Lotes y sesiones tienen dos temporizadores:

- El **tiempo de vida máximo** (TTL) empieza cuando arranca el primer trabajo y
  no se detiene. Al llegar a su fin, el lote o la sesión termina: lo que se está
  ejecutando acaba y lo que está en cola falla.
- El **TTL interactivo** empieza al terminar cada trabajo. Si no llega otro a
  tiempo, la carga se desactiva temporalmente y la cola vuelve a la normalidad;
  un nuevo trabajo puede reactivarla, haciendo cola, mientras no se alcance el
  máximo.

|                  | TTL máximo | TTL interactivo |
| ---------------- | ---------- | --------------- |
| lote (pago)      | 8 h        | 1 min           |
| lote (Open)      | 10 min     | 1 min           |
| sesión (Premium) | 8 h        | 60 s            |

El interactivo no se puede cambiar; el máximo sí, con `max_time`.

## Cómo elegir

La recomendación general: usa `batch`, salvo que tu carga no tenga todas las
entradas listas al principio.

| Situación                               | Modo                    |
| --------------------------------------- | ----------------------- |
| una sola petición                       | job                     |
| muchos trabajos independientes          | **batch** (por defecto) |
| iterativo: optimizador clásico en bucle | session                 |
| trabajos de menos de 1 min de QPU       | júntalos en uno mayor   |

`Batch` evita la cola para cada trabajo tras el primero, compila en paralelo,
sufre poca deriva entre trabajos, da resultados parciales si algo falla y es más
barato que una sesión. `Session` da todo eso más acceso exclusivo: ideal para
cargas iterativas que posprocesan antes del siguiente paso, pero más cara,
porque cobra el tiempo activo. Y si cada trabajo usa menos de un minuto de QPU,
júntalos en uno más grande: hay una sobrecarga fija por trabajo, y el
preprocesamiento clásico admite hasta cinco trabajos en paralelo.

**Piensa.** Quieres comparar seis configuraciones de mitigación sobre el mismo
circuito y tienes todo listo desde el principio. ¿Qué modo?

<details>
<summary>Respuesta</summary>

`batch`: varios trabajos independientes con todas las entradas listas. Una
sesión solo aporta exclusividad que esta carga no necesita, y seis trabajos
cortos quizá convenga juntarlos.

</details>

## Usar un lote

Un lote se abre con el gestor de contexto `with Batch`, pasando el backend;
dentro, las primitivas se crean sin modo y lo heredan. O creando un objeto
`Batch` y pasándolo como `mode`; entonces hay que cerrarlo a mano con `close()`.
Al cerrar, el lote deja de aceptar trabajos, pero los enviados terminan.

### Antes de ejecutar, apuesta

Vamos a abrir un lote y a pedirle sus detalles. Pero con un backend simulado no
hay servicio detrás. ¿Qué crees que imprime `batch.details()`?

<details>
<summary>Resultado</summary>

`None`. En el modo de prueba local la sintaxis funciona, pero los modos se
ignoran: no hay lote real del que dar detalles.

</details>

```python
from qiskit import QuantumCircuit
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_ibm_runtime import Batch
from qiskit_ibm_runtime.executor_sampler import Sampler
from qiskit_ibm_runtime.fake_provider import FakeBelemV2

backend = FakeBelemV2()
bell = QuantumCircuit(2)
bell.h(0)
bell.cx(0, 1)
bell.measure_all()
isa = generate_preset_pass_manager(backend=backend, optimization_level=1).run(bell)

with Batch(backend=backend, max_time="25m"):
    sampler = Sampler()
    jobs = [sampler.run([isa]) for _ in range(3)]
print([job.result()[0].data.meas.num_shots for job in jobs])

batch = Batch(backend=backend)
batch.close()
print(batch.details())
```

```text
[4096, 4096, 4096]
None
```

Un patrón útil: partir una lista larga de circuitos en varios trabajos dentro de
un lote, para aprovechar el preprocesamiento en paralelo. Y cuidado con dejar el
lote abierto: si envías trabajos más tarde, puede alcanzarse el TTL antes de que
corran.

## Usar una sesión

Con sesiones es igual: `with Session`, o un objeto `Session` que se cierra a
mano. Si abres una y no envías trabajos en treinta minutos, se cierra sola.
`session.status()` dice si está pendiente, aceptando trabajos, sin aceptar
trabajos o cerrada. El uso típico: un optimizador clásico que llama a
`Estimator` en cada iteración.

```python no-run
from scipy.optimize import minimize
from qiskit_ibm_runtime import Session
from qiskit_ibm_runtime.executor_estimator import Estimator

with Session(backend=backend) as session:
    estimator = Estimator(options={"default_shots": int(1e4)})
    res = minimize(
        cost_func,
        x0,
        args=(ansatz, hamiltonian, estimator),
        method="cobyla",
        options={"maxiter": 25},
    )
    print(session.status())
```

| Fin de la sesión   | Trabajos en cola          |
| ------------------ | ------------------------- |
| TTL máximo         | se cancelan               |
| `session.cancel()` | se cancelan               |
| `session.close()`  | se ejecutan con prioridad |

Dentro de una misma sesión puedes ejecutar dos optimizaciones a la vez, con
hilos y etiquetas distintas.

## Preguntas frecuentes

| Pregunta                             | Respuesta                                     |
| ------------------------------------ | --------------------------------------------- |
| ¿Trabajos en paralelo en un lote?    | hasta los carriles libres (normalmente 5)     |
| ¿Cada trabajo del lote hace cola?    | no: tras el primero, el resto tiene prioridad |
| ¿Calibraciones durante la carga?     | lote: sí · sesión: no                         |
| ¿La sesión cobra aunque esté ociosa? | sí: cierra siempre tus sesiones               |

**Piensa.** Terminas de enviar trabajos a una sesión y llamas a
`session.close()`. ¿Qué pasa con los que seguían en cola?

<details>
<summary>Respuesta</summary>

Se ejecutan con prioridad. Al cerrar se corta la entrada de trabajos nuevos,
pero los enviados terminan. `cancel()` en cambio los cancela.

</details>

## Tu turno

Tres ejercicios: abrir un lote local y recoger tres resultados, repartir veinte
circuitos en cinco trabajos sin perder ni repetir ninguno y escribir la función
que elige `job`, `batch` o `session` según la carga y el plan.

```sh
rising pull qiskit/6.31
cd 6.31-tres-trabajos
rising watch
```

Los otros dos son `qiskit/6.32` y `qiskit/6.33`.

## Tu proyecto: hito VII

El hito siete del proyecto de espines junta lo de esta unidad. Primero comparas
la cadena de Ising con y sin puertas fraccionales: tus pasos de Trotter son
justo `rx` y `rzz`. Después mides varios pasos de tiempo en un lote, cada uno en
su trabajo. Y preparas la segunda ejecución real: una guardia estima el uso con
la fórmula de la lección del hito V y solo deja enviar si el interruptor está
encendido y cabe en lo que queda de tu plan Open. Los ejercicios `qiskit/6.34`,
`qiskit/6.35` y `qiskit/6.36` construyen la cadena, el lote y la guardia. La
práctica recalcula los resultados de los hitos anteriores, así que no depende de
ellos.

## Para pensar

- El modo correcto depende de la forma de la carga, no del experimento. ¿Qué
  tres preguntas harías antes de elegir?
- Una sesión cobra su tiempo activo aunque no ejecute nada. ¿Qué hábito evitaría
  pagar una ventana vacía?

## Resumen

- `job`: una petición · `batch`: trabajos independientes, todos a la vez ·
  `session`: ventana exclusiva.
- Recomendación: `batch` por defecto; `session` solo para cargas iterativas;
  `job` para una sola petición.
- TTL máximo (8 h en planes de pago; lote Open 10 min) e interactivo (1 min lote
  · 60 s sesión).
- En local los modos se ignoran; el plan Open no admite sesiones.
- Cierra siempre tus sesiones: cobran aunque estén ociosas.

Para seguir por tu cuenta:

- Parte 500 circuitos aleatorios en 5 trabajos, envíalos dentro de un `Batch`
  local y mira `batch.details()`.
- Guías originales:
  [execution-modes](https://quantum.cloud.ibm.com/docs/en/guides/execution-modes),
  [choose-execution-mode](https://quantum.cloud.ibm.com/docs/en/guides/choose-execution-mode),
  [run-jobs-batch](https://quantum.cloud.ibm.com/docs/en/guides/run-jobs-batch),
  [run-jobs-session](https://quantum.cloud.ibm.com/docs/en/guides/run-jobs-session)
  y
  [execution-modes-faq](https://quantum.cloud.ibm.com/docs/en/guides/execution-modes-faq).
