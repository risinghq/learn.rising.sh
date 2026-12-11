# La API REST

Todo lo que hace Qiskit con el servicio de IBM pasa por una API REST. Puedes
usarla directamente, desde cualquier lenguaje o entorno: los ejemplos aquí usan
el módulo `requests` de Python, pero valdría `curl` o JavaScript.

Ninguna sección pide cuenta: los bloques que hablan con el servicio están
marcados `no-run`, y los que preparan el cuerpo de un trabajo o leen resultados
corren en tu equipo.

## El token portador

El primer paso convierte tu clave API en un **token portador** del servicio de
identidad de IBM Cloud, IAM. Es una credencial temporal: dura como máximo una
hora.

```sh
$ curl -X POST 'https://iam.cloud.ibm.com/identity/token' \
    -H 'Content-Type: application/x-www-form-urlencoded' \
    -d 'grant_type=urn:ibm:params:oauth:grant-type:apikey&apikey=MI_CLAVE'
```

```text
{"access_token": "eyJhbGciOiJIUz…", "token_type": "Bearer", "expires_in": 3600}
```

## Autenticar las peticiones

Cada petición lleva dos cabeceras: `Authorization`, con `Bearer` y el token, y
`Service-CRN`, con el CRN de tu instancia.

En un entorno de confianza, guarda la clave en una variable de entorno,
`IQP_API_TOKEN`, y léela con `os.environ`; aun así, queda en texto plano en tu
equipo, así que protégela. Por ejemplo, una petición GET a la ruta `usage`
devuelve tu consumo:

```python no-run
import os
import requests

api_key = os.environ["IQP_API_TOKEN"]
bearer = requests.post(
    "https://iam.cloud.ibm.com/identity/token",
    headers={"Content-Type": "application/x-www-form-urlencoded"},
    data=f"grant_type=urn:ibm:params:oauth:grant-type:apikey&apikey={api_key}",
).json()["access_token"]
headers = {
    "Authorization": f"Bearer {bearer}",
    "Service-CRN": "<CRN>",
    "Content-Type": "application/json",
}
usage = requests.get("https://quantum.cloud.ibm.com/api/v1/usage", headers=headers)
```

## Un trabajo de Estimator

Para enviar un trabajo, POST a la ruta `jobs`. El cuerpo lleva el `program_id`,
`estimator` o `sampler`, el nombre del `backend`, y en `params` los PUBs.

Cada PUB es una lista: el circuito como texto OpenQASM 3, ya transpilado; los
observables, como un diccionario de cadena de Pauli a coeficiente; y los
parámetros, o `None`. Las opciones van en `params.options`, con los mismos
nombres que en Qiskit: `resilience` con ZNE, `dynamical_decoupling` o
`twirling`. La respuesta trae el `id` del trabajo:

```python no-run
job_input = {
    "program_id": "estimator",
    "backend": "ibm_fez",
    "params": {
        "pubs": [[isa_qasm3, {"IIZII": 1, "XIZZZ": 2.3}, None]],
        "options": {
            "resilience": {
                "measure_mitigation": True,
                "zne_mitigation": True,
                "zne": {"noise_factors": [1, 3, 5]},
            }
        },
    },
}
response = requests.post(
    "https://quantum.cloud.ibm.com/api/v1/jobs", headers=headers, json=job_input
)
job_id = response.json()["id"]
```

## Un trabajo de Sampler

Un trabajo de Sampler se envía igual, con `program_id: "sampler"`. Su PUB es
`[circuito, parámetros, disparos]`: un circuito sin parámetros lleva `None` en
la segunda posición.

Construimos el cuerpo completo sin enviarlo, transpilando para un backend falso
y exportando a OpenQASM 3:

```python
import json

import qiskit.qasm3
from qiskit import QuantumCircuit
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_ibm_runtime.fake_provider import FakeManilaV2

backend = FakeManilaV2()
pm = generate_preset_pass_manager(backend=backend, optimization_level=1)

bell = QuantumCircuit(2, 2)
bell.h(0)
bell.cx(0, 1)
bell.measure([0, 1], [0, 1])
qasm = qiskit.qasm3.dumps(pm.run(bell))

cuerpo_sampler = {
    "program_id": "sampler",
    "backend": "ibm_fez",
    "params": {"pubs": [[qasm, None, 500]]},
}
print(json.dumps(cuerpo_sampler["params"]["pubs"][0][1:]))
```

```text
[null, 500]
```

### Antes de leer los resultados, apuesta

El trabajo de Sampler terminó y pedimos sus resultados con un GET. La respuesta
es un JSON con los datos del registro `c`, en `results[0]["data"]["c"]`. Un
disparo medido como `10` en el registro, ¿cómo llega dentro de `samples`?

<details>
<summary>Resultado</summary>

Como el hexadecimal `'0x2'`: cada disparo es un número entero en hexadecimal, no
una cadena de bits.

</details>

## Estado y resultados

Con el `id`, `GET /jobs/<id>` da el estado y `GET /jobs/<id>/results`, los
resultados en JSON:

```python no-run
state = requests.get(f"{url}/{job_id}", headers=headers).json()["state"]
results = requests.get(f"{url}/{job_id}/results", headers=headers).json()["results"]
```

Para Estimator vienen `evs`, `stds` y `ensemble_standard_error`, más la
metadata. Para Sampler, los datos del registro `c` vienen como `samples`: cada
disparo es un número hexadecimal:

```text
Estimator: [{'data': {'evs': 0.7429, 'stds': 0.0299, 'ensemble_standard_error': 0.0326}, …}]
Sampler:   results[0]['data']['c']['samples'] → ['0x3', '0x0', '0x2', '0x1', …]
```

Cero x tres es `11` en binario. Para contar con `get_counts` hay que convertir
cada hexadecimal a una cadena de bits y rellenar con ceros hasta el ancho del
registro:

```python
muestras = ["0x3", "0x0", "0x2", "0x1"]
conteos = {}
for h in muestras:
    bits = format(int(h, 16), "b").zfill(2)
    conteos[bits] = conteos.get(bits, 0) + 1
print(dict(sorted(conteos.items())))
```

```text
{'00': 1, '01': 1, '10': 1, '11': 1}
```

**Piensa.** ¿Qué cadena de bits es `'0x2'` en un registro de 2 bits?

<details>
<summary>Respuesta</summary>

`'10'`: 2 en binario es `10`, el bit 1 vale 1 y el bit 0 vale 0. `'01'` sería
`0x1` y `'11'` sería `0x3`.

</details>

## Circuitos con parámetros

Con parámetros, el flujo es: construir y transpilar el circuito en Qiskit,
exportarlo con `qasm3.dumps`, donde los parámetros quedan como entradas, y pasar
los valores en el PUB, como lista o como diccionario de nombre a valor, con el
número de disparos al final:

```python
import qiskit.qasm3
from qiskit import QuantumCircuit
from qiskit.circuit import Parameter

theta, phi = Parameter("theta"), Parameter("phi")
qc = QuantumCircuit(2)
qc.rx(theta, 0)
qc.ry(phi, 1)
qc.cx(0, 1)
qc.measure_all()
qasm_str = qiskit.qasm3.dumps(pm.run(qc))
cuerpo_param = {
    "program_id": "sampler",
    "backend": "ibm_fez",
    "params": {"pubs": [[qasm_str, {"theta": 1.57, "phi": 3.14}, 500]]},
}
print(json.dumps(cuerpo_param["params"]["pubs"][0][1:]))
```

```text
[{"theta": 1.57, "phi": 3.14}, 500]
```

## Sesiones y lotes por REST

Para las sesiones hay otra ruta, `sessions`. Un POST con el `backend` y
`mode: "dedicated"` crea una sesión y devuelve su `id`. Recuerda: el plan Open
no permite sesiones.

Cada trabajo que quieras dentro de ella lleva ese `session_id` en su cuerpo. Al
terminar, ciérrala con `DELETE /sessions/<id>/close`: así reduces la espera de
otros usuarios. Un lote se crea igual, con `mode: "batch"`:

```python no-run
r = requests.post(
    f"{base}/sessions", headers=headers, json={"backend": backend, "mode": "dedicated"}
)  # o "batch"
session_id = r.json()["id"]
job_input["session_id"] = session_id
requests.post(f"{base}/jobs", headers=headers, json=job_input)
requests.delete(f"{base}/sessions/{session_id}/close", headers=headers)
```

**Piensa.** Tu script REST funcionó por la mañana y por la tarde todas las
peticiones dan 401. ¿Qué es lo más probable?

<details>
<summary>Respuesta</summary>

El token portador caducó: dura como máximo una hora. Genera uno nuevo a partir
de tu clave API. El CRN de una instancia no cambia, y que te revoquen la clave
es mucho menos frecuente.

</details>

## Tu proyecto: hito V

Con esto llegas al hito cinco del proyecto: tu primera ejecución en un
procesador cuántico real, con un presupuesto de como máximo un minuto de QPU.
Antes de enviar, estimas el tiempo de QPU con la fórmula que da la guía de colas
y costos. La práctica corre en un procesador falso, sin cuenta, y sus
comprobaciones pasan ahí; un interruptor, bien marcado, manda el mismo trabajo a
hardware real con tu cuenta guardada, y solo se envía si pulsas el botón y la
estimación cabe en el presupuesto.

## Tu turno

Preparas los cuerpos de los trabajos y lees resultados, todo en tu equipo, sin
enviar nada. El primero arma el cuerpo de un trabajo de Sampler con un circuito
en OpenQASM 3:

```sh
rising pull qiskit/8.16
cd 8.16-cuerpo-sampler
rising watch
```

Los otros dos son `qiskit/8.17` (`8.17-decodificar-samples`, decodificar los
disparos en hexadecimal para que los conteos coincidan) y `qiskit/8.18`
(`8.18-cuerpo-estimator`, el cuerpo de un trabajo de Estimator con su observable
y sus opciones).

## Para pensar

- Tu estimación de uso para el hito V dio varios segundos. ¿Qué cambiarías, y en
  qué orden, si superara tu presupuesto de un minuto?
- Cuando tengas la curva medida en un QPU, ¿qué parte de la diferencia con la
  curva exacta atribuirías al error de Trotter y qué parte al ruido? ¿Cómo lo
  comprobarías?

## Resumen

- La clave API se cambia por un token portador IAM, que dura como máximo una
  hora.
- Cada petición lleva `Authorization: Bearer …` y `Service-CRN`.
- `POST /v1/jobs` con `program_id` (`estimator`/`sampler`), `backend` y
  `params.pubs` en OpenQASM 3.
- Sampler devuelve los disparos como hexadecimales; Estimator, `evs` y `stds`.
- Sesiones: `POST /v1/sessions` (`dedicated` o `batch`), `session_id` en cada
  trabajo y `DELETE …/close` al terminar.

Para seguir por tu cuenta:

- Escribe un script con `requests` que liste tus trabajos recientes (consulta la
  [referencia de la API REST](https://quantum.cloud.ibm.com/docs/en/api/qiskit-runtime-rest)).
- Exporta a OpenQASM 3 un circuito transpilado para un backend y envíalo como
  trabajo de Sampler por REST.
- Guías originales:
  [cloud-setup-rest-api](https://quantum.cloud.ibm.com/docs/en/guides/cloud-setup-rest-api)
  ·
  [estimator-rest-api](https://quantum.cloud.ibm.com/docs/en/guides/estimator-rest-api)
  ·
  [sampler-rest-api](https://quantum.cloud.ibm.com/docs/en/guides/sampler-rest-api)
  ·
  [execution-modes-rest-api](https://quantum.cloud.ibm.com/docs/en/guides/execution-modes-rest-api).
