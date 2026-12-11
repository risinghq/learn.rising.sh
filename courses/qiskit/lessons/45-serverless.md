# Qiskit Serverless

Qiskit Serverless ejecuta el patrón completo de Qiskit en la nube de IBM, no
solo la parte cuántica. Vas a escribir un programa, subirlo, ejecutarlo y
paralelizar su trabajo clásico.

Necesitas saber transpilar un circuito y que `run` devuelve un `job`, de las
lecciones anteriores.

## Para qué sirve

Sirve para tres cosas:

- Paralelizar tareas clásicas, como el preprocesamiento y el posprocesamiento.
- Mantener vivos trabajos largos aunque apagues tu computadora.
- Desplegar programas reutilizables.

Es experimental y solo está en los planes Premium, Flex y On-Prem. Los recursos
por nodo:

| Nodo    | Recursos                    | Trabajos activos |
| ------- | --------------------------- | ---------------- |
| normal  | 24 vCPU · 120 GB            | 2                |
| con GPU | 24 vCPU · 120 GB · 1 × L40S | 4                |

Se instalan dos paquetes, que piden Python 3.11 o posterior:
`qiskit-ibm-catalog`, el cliente que sube y ejecuta programas, y
`qiskit_serverless`, las herramientas del lado del servidor.

```sh
pip install qiskit-ibm-catalog qiskit_serverless
```

## Escribir el programa

Un programa de Serverless es un archivo de Python dentro de una carpeta propia,
por ejemplo `source_files/`, que se sube entera. El programa lee sus entradas
con `get_arguments()`, que solo admite valores serializables: por eso se pasa el
nombre del backend como texto, no el objeto. Dentro del programa, el servicio se
crea con `get_runtime_service()`, no con `QiskitRuntimeService`: así los
trabajos que lance quedan vinculados al trabajo de Serverless, para su estado,
registros y uso. Al final, `save_result` devuelve los resultados.

```python no-run
# source_files/transpile_remote.py
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_serverless import get_arguments, save_result, get_runtime_service

arguments = get_arguments()
circuits = arguments.get("circuits")
backend_name = arguments.get("backend_name")
optimization_level = arguments.get("optimization_level")

service = get_runtime_service()
backend = service.backend(backend_name)
pm = generate_preset_pass_manager(optimization_level=optimization_level, backend=backend)

save_result({"transpiled_circuits": [pm.run(c) for c in circuits]})
```

**Piensa.** ¿Qué problema tiene la llamada
`program.run(circuits=circuits, backend=backend)`?

<details>
<summary>Respuesta</summary>

El objeto `backend` no se puede serializar. Las entradas y salidas de un
programa deben ser datos simples: se pasa `backend_name="ibm_fez"` y el backend
se crea dentro del programa.

</details>

## Subirlo

Te autenticas con `QiskitServerless`, que usa tu clave de API guardada, igual
que en la lección de la cuenta. Luego describes el programa con
`QiskitFunction`: un título, el archivo de entrada (`entrypoint`) y la carpeta
de trabajo (`working_dir`). `upload` comprime la carpeta y la sube, y
`serverless.list()` muestra tus programas. También puedes declarar dependencias
de pip.

```python no-run
from qiskit_ibm_catalog import QiskitServerless, QiskitFunction

serverless = QiskitServerless()
transpile_remote = QiskitFunction(
    title="transpile_remote_serverless",
    entrypoint="transpile_remote.py",
    working_dir="./source_files/",
)
serverless.upload(transpile_remote)
serverless.list()
```

```text
[QiskitFunction(transpile_remote_serverless)]
```

## Ejecutarlo

Cargas el programa con `load` y lo llamas con `run`, pasando las entradas como
argumentos con nombre, igual que una función de Python.

```python no-run
program = serverless.load("transpile_remote_serverless")
job = program.run(circuits=circuits, backend_name="ibm_fez", optimization_level=3)
job.status()  # QUEUED → INITIALIZING → RUNNING → DONE
job.logs()  # salidas de print()
job.result()  # {"transpiled_circuits": [...]}
job.stop()
serverless.jobs()  # trabajos anteriores
```

El trabajo recorre estos estados:

- `QUEUED`: en cola.
- `INITIALIZING`: se prepara el entorno y se instalan las dependencias.
- `RUNNING`: el programa corre. `job.logs()` muestra lo que imprime.
- `DONE`: terminado. `job.result()` devuelve lo guardado con `save_result`.

`job.stop()` lo detiene, y `serverless.jobs()` lista los trabajos anteriores.

## Anunciar la etapa

Dentro del programa puedes decir en qué etapa estás con `update_status`. Los
estados detallados siguen el patrón: mapear el problema, optimizar para el
hardware, esperar al QPU, ejecutar en el QPU y posprocesar. Al terminar con
`save_result`, el estado pasa a `DONE` automáticamente.

```python no-run
from qiskit_serverless import update_status, Job

update_status(Job.MAPPING)  # RUNNING: MAPPING
update_status(Job.OPTIMIZING_HARDWARE)  # RUNNING: OPTIMIZING_FOR_HARDWARE
update_status(Job.WAITING_QPU)  # RUNNING: WAITING_FOR_QPU
update_status(Job.EXECUTING_QPU)  # RUNNING: EXECUTING_QPU
update_status(Job.POST_PROCESSING)  # RUNNING: POST_PROCESSING
```

## Paralelizar

La ventaja principal es paralelizar trabajo clásico. Decoras una función con
`distribute_task`, indicando los recursos que necesita cada tarea, y cada
llamada corre en su propio trabajador. `get` espera y reúne los resultados.
Puedes pedir núcleos completos o fracciones, y memoria en bytes.

### Antes de paralelizar, apuesta

Esta función lleva el decorador `distribute_task` y la llamamos una vez con un
circuito. ¿Qué es `x` justo después de la llamada?

```python no-run
@distribute_task(target={"cpu": 1})
def transpile_remote(circuit, optimization_level, backend):
    pm = generate_preset_pass_manager(
        optimization_level=optimization_level, backend=service.backend(backend)
    )
    return pm.run(circuit)


x = transpile_remote(circuit, 3, backend)
```

<details>
<summary>Resultado</summary>

`x` no es el circuito transpilado: es una referencia a una tarea asíncrona que
corre en otro trabajador. El resultado se recoge con `get`.

</details>

El patrón completo crea una referencia por circuito y reúne los resultados:

```python no-run
from qiskit_serverless import distribute_task, get


@distribute_task(target={"cpu": 1})
def transpile_remote(circuit, optimization_level, backend):
    pm = generate_preset_pass_manager(
        optimization_level=optimization_level, backend=service.backend(backend)
    )
    return pm.run(circuit)


refs = [transpile_remote(c, 3, backend) for c in circuit_list]  # en paralelo
transpiled = get(refs)

# @distribute_task(target={"cpu": 16, "mem": 2 * 1024**3})
```

La misma idea funciona en local con un `ThreadPoolExecutor`: cada llamada
devuelve un `Future` enseguida, y `get` espera por cada referencia. Así se
comporta el decorador, simulado con un transpile para `FakeFez`:

```python
from concurrent.futures import ThreadPoolExecutor

from qiskit import QuantumCircuit
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_ibm_runtime.fake_provider import FakeFez

pool = ThreadPoolExecutor(max_workers=4)


def distribute_task(target):
    def decorador(funcion):
        return lambda *args: pool.submit(funcion, *args)

    return decorador


def get(refs):
    return [ref.result() for ref in refs]


backend = FakeFez()
pm = generate_preset_pass_manager(optimization_level=1, backend=backend, seed_transpiler=1)


@distribute_task(target={"cpu": 1})
def transpilar(circuito):
    return pm.run(circuito).depth()


qc = QuantumCircuit(2)
qc.h(0)
qc.cx(0, 1)
x = transpilar(qc)
print(type(x).__name__)
refs = [transpilar(qc) for _ in range(3)]
print(get(refs))
```

```text
Future
[7, 7, 7]
```

## Gestionar datos

Serverless tiene un directorio de datos, `/data`, compartido entre tus
programas, con dos limitaciones: solo archivos `tar` y `h5`, y sin subcarpetas.
`file_upload` sube un archivo asociado a una función, `files` los lista, y desde
el programa `file_download` lo descarga para descomprimirlo y usarlo como en
local. `file_delete` lo borra.

```python no-run
serverless.file_upload(file="transpile_demo.tar", function=transpile_remote)
serverless.files(function=transpile_remote)
# dentro del programa:
path = serverless.file_download(serverless.files()[0])
serverless.file_delete(...)
```

## Portar tu código

Para llevar a Serverless un experimento que ya tienes en local:

| En local                 | En Serverless                      |
| ------------------------ | ---------------------------------- |
| variables en el cuaderno | `get_arguments()`                  |
| `QiskitRuntimeService()` | `get_runtime_service()`            |
| bucle secuencial         | `@distribute_task` + `get(refs)`   |
| `print(resultado)`       | `save_result({...})`               |
| excepción en pantalla    | `try` + `traceback` → `job.logs()` |

La guía recomienda además envolver el trabajo en un `try` e imprimir la traza de
cualquier excepción, para verla después en los registros.

## Tu turno

Tres ejercicios sobre el contrato de Serverless en local: transpilar una lista
de circuitos para `FakeFez`, corregir la entrada para que sea serializable y
repartir el trabajo con `distribute_task` y `get`.

```sh
rising pull qiskit/7.1
cd 7.1-ejecutar-programa
rising watch
```

Los otros dos son `qiskit/7.2` y `qiskit/7.3`.

## Para pensar

- ¿Por qué exige Serverless que las entradas sean serializables? Piensa en dónde
  corre tu programa y dónde corre tu cuaderno.
- Tienes un cuaderno que transpila 500 circuitos uno tras otro. ¿Qué cambiarías
  para llevarlo a Serverless, y qué partes dejarías secuenciales?

## Resumen

- Un programa remoto lee con `get_arguments()` y devuelve con `save_result()`.
- Se describe con `QiskitFunction(title, entrypoint, working_dir)` y se sube con
  `serverless.upload`; se ejecuta con `load(...).run(...)`.
- `@distribute_task(target={"cpu": 1})` devuelve referencias; `get(refs)` reúne
  los resultados.
- Dentro del programa: `get_runtime_service()`; datos en `/data` (solo `tar` y
  `h5`).

Para seguir por tu cuenta:

- Convierte en programa de Serverless un cuaderno tuyo que transpile 30
  circuitos aleatorios y compara el tiempo con la versión local.
- Consulta la documentación actual en
  [Qiskit Serverless en GitHub](https://qiskit.github.io/qiskit-serverless/): la
  herramienta cambia rápido.
- Guías originales:
  [serverless](https://quantum.cloud.ibm.com/docs/en/guides/serverless),
  [serverless-first-program](https://quantum.cloud.ibm.com/docs/en/guides/serverless-first-program),
  [serverless-run-first-workload](https://quantum.cloud.ibm.com/docs/en/guides/serverless-run-first-workload),
  [serverless-manage-resources](https://quantum.cloud.ibm.com/docs/en/guides/serverless-manage-resources)
  y
  [serverless-port-code](https://quantum.cloud.ibm.com/docs/en/guides/serverless-port-code).
