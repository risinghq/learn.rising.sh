# Qiskit Functions

Las Qiskit Functions empaquetan parte del flujo de trabajo cuántico y lo
ejecutan en la nube de IBM. Las ofrecen IBM y empresas socias. Vas a distinguir
sus dos tipos, cargar una función del catálogo, ejecutarla y seguir su trabajo.

Necesitas saber qué es un PUB y cómo se sigue un `job`, de las lecciones
anteriores.

## Dos tipos de funciones

Son experimentales y solo están en los planes Premium, Flex y On-Prem.

- **De circuito**: reciben PUBs abstractos y devuelven valores esperados
  mitigados. Transpilan, suprimen y mitigan errores por ti. Son para
  investigadores que quieren centrarse en el algoritmo.
- **De aplicación**: reciben datos del dominio, como moléculas o grafos, y
  devuelven respuestas del dominio, como energías u óptimos. Son para expertos
  de otras áreas que integran computación cuántica sin traducir sus datos a
  circuitos.

## Acceder al catálogo

Las funciones de IBM se pueden usar directamente; las de terceros piden una
licencia o una prueba gratuita, que se solicita desde el catálogo indicando el
identificador de tu grupo de acceso de IBM Cloud.

El cliente es el paquete `qiskit-ibm-catalog`. Igual que con el servicio de
Runtime, guardas tu cuenta una vez con `save_account`, en un entorno de
confianza, y después basta con `QiskitFunctionsCatalog`. La instancia debe tener
habilitado el acceso a Functions. Y lo de siempre: nunca pongas tu clave de API
en el código.

```sh
pip install qiskit-ibm-catalog
```

```python no-run
from qiskit_ibm_catalog import QiskitFunctionsCatalog

QiskitFunctionsCatalog.save_account(
    channel="ibm_quantum_platform", token="<tu-clave>", instance="<crn>"
)  # una vez
catalog = QiskitFunctionsCatalog(channel="ibm_quantum_platform")
catalog.list()
```

```text
[QiskitFunction(qunova/hivqe-chemistry),
 QiskitFunction(algorithmiq/tem),
 QiskitFunction(qedma/qesem),
 QiskitFunction(ibm/circuit-function),
 QiskitFunction(q-ctrl/optimization-solver), ...]
```

## Ejecutar una función

Cargas una función con `catalog.load` y su nombre, `proveedor/nombre`. Cada
función tiene sus propias entradas y opciones: esta, QESEM de Qedma, recibe PUBs
y el nombre del backend.

```python no-run
qesem = catalog.load("qedma/qesem")
job = qesem.run(
    pubs=[(circuit, [avg_magnetization, observable])],
    backend_name="ibm_fez",
)
print(job.job_id)
```

Por defecto solo puedes tener un trabajo de función en ejecución a la vez.

### Antes de ejecutar, apuesta

Ejecutas la función nombrando un backend al que tu instancia no tiene acceso:

```python no-run
job = qesem.run(
    pubs=[(circuit, [avg_magnetization])],
    backend_name="ibm_inexistente",  # tu instancia no lo ve
)
```

¿Qué hace `run`?

<details>
<summary>Resultado</summary>

Falla enseguida, con un error. Antes de enviar nada, `run` comprueba tu
capacidad restante y el acceso al backend, en vez de dejar que el trabajo falle
después en la cola.

</details>

La misma comprobación, en local: la función conoce sus backends y rechaza el
trabajo antes de lanzarlo.

```python
class Funcion:
    backends = frozenset(("fake_fez", "fake_brisbane"))

    def run(self, pubs, backend_name):
        if backend_name not in self.backends:
            raise ValueError(f"sin acceso a {backend_name}")
        return "job"


try:
    Funcion().run(pubs=[], backend_name="ibm_inexistente")
except ValueError as e:
    print("ValueError:", e)
```

```text
ValueError: sin acceso a ibm_inexistente
```

## Estados del trabajo

Los estados son los de Serverless:

- `QUEUED`: en cola, con prioridad según cuánto hayas usado Functions.
- `INITIALIZING`: se prepara el entorno.
- `RUNNING`: con los subestados `MAPPING`, `OPTIMIZING_FOR_HARDWARE`,
  `WAITING_FOR_QPU`, `EXECUTING_QPU` y `POST_PROCESSING`.
- `DONE`: terminado.
- `ERROR`: si algo falló; `job.error_message()` dice por qué.
- `CANCELED`: cancelado.

## Seguir y depurar

`status`, `result` y `cancel`, como siempre. Una función lanza sus propios
trabajos de Runtime: `runtime_jobs()` devuelve sus identificadores y
`runtime_sessions()` las sesiones o lotes que agrupó. `logs()` trae los
registros, y `filtered_logs(include=...)` solo las líneas que coinciden con una
expresión regular. `catalog.jobs` lista tus trabajos con filtros por función,
estado o fecha, y `catalog.job` recupera uno por su identificador.

```python no-run
job.status()
job.result()
job.cancel()
job.runtime_jobs()  # IDs de los trabajos de Runtime
job.runtime_sessions()
print(job.filtered_logs(include="iteration"))
catalog.jobs(function=qesem, status="ERROR", created_after="2024-01-01T00:00:00Z", limit=5)
catalog.job(job_id)
job.error_message()
```

**Piensa.** Una química quiere la energía del estado fundamental de una molécula
y no sabe nada de circuitos. ¿Qué tipo de función le conviene?

<details>
<summary>Respuesta</summary>

Una función de aplicación, por ejemplo HI-VQE de Qunova: recibe la geometría de
la molécula y devuelve energías. Una de circuito necesitaría que ya tuviera
circuitos y observables.

</details>

## Tu turno

Tres ejercicios sobre la interfaz del catálogo, en local: cargar y ejecutar una
función y seguir sus estados, corregir el nombre de un backend accesible y
reunir en un resumen los estados, trabajos de Runtime, registros y error de un
trabajo.

```sh
rising pull qiskit/7.7
cd 7.7-ejecutar-funcion
rising watch
```

Los otros dos son `qiskit/7.8` y `qiskit/7.9`.

## Para pensar

- ¿Por qué conviene que `run` valide el acceso al backend antes de enviar el
  trabajo, en lugar de dejar que falle en la cola?
- Tu trabajo lleva horas en `RUNNING` y quieres saber qué pasa. ¿Qué métodos del
  trabajo usarías, en qué orden, y qué esperas encontrar en cada uno?

## Resumen

- Funciones de circuito (PUBs → valores mitigados) y de aplicación (datos del
  dominio → solución).
- `QiskitFunctionsCatalog` · `catalog.list()` ·
  `catalog.load("proveedor/nombre")`.
- `function.run(...)` · un trabajo a la vez · `status`, `result`, `logs`,
  `cancel`.
- `runtime_jobs()`, `runtime_sessions()`, `catalog.jobs(...)`,
  `error_message()`.

Para seguir por tu cuenta:

- Abre el [catálogo de funciones](https://quantum.cloud.ibm.com/functions) y lee
  la ficha de una función de circuito y una de aplicación.
- Si tienes plan Premium, ejecuta `ibm/circuit-function` con un circuito pequeño
  y revisa sus `runtime_jobs()`.
- Guías originales:
  [functions](https://quantum.cloud.ibm.com/docs/en/guides/functions) y
  [functions-get-started](https://quantum.cloud.ibm.com/docs/en/guides/functions-get-started).
