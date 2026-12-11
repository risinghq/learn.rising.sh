# HPC: QRMI y Slurm

En un centro de supercomputación los trabajos se reparten con gestores como
Slurm. La interfaz QRMI permite tratar a los QPUs como un recurso más. Vas a ver
cómo la configura el administrador, cómo pides QPUs en un trabajo y cómo los usa
tu aplicación.

Necesitas conocer las primitivas `Sampler` y `Estimator` y la transpilación a un
backend. No necesitas Slurm ni cuenta: los ejercicios repiten en Python lo que
hace el plugin.

## QRMI

QRMI es una biblioteca independiente del fabricante: una capa intermedia ligera
que oculta la complejidad de controlar un recurso cuántico con un conjunto
simple de operaciones: adquirir, ejecutar, consultar y liberar. Está escrita en
Rust, con interfaces de C y de Python, y funciona en varias distribuciones de
Linux y en macOS. Incluye `task-runner`, una herramienta de línea de comandos
para ejecutar cargas cuánticas.

```text
aplicación HPC → QRMI (Rust · C · Python) → QPU (IBM · Pasqal · acceso directo)
```

## Construir y depurar

Para construirla, `cargo build --release` genera la biblioteca de Rust y C, y
`maturin` produce las ruedas de Python, que luego se instalan en los nodos con
`pip`.

Para depurar, la variable de entorno `RUST_LOG` controla los registros: `error`,
`warn` (el valor por defecto), `info`, `debug` y `trace`, que muestra hasta las
transacciones HTTP.

```sh
cargo build --release
CARGO_TARGET_DIR=./target/release/maturin maturin build --release
pip install <rueda>
RUST_LOG=trace <tu programa con QRMI>
```

## El plugin SPANK para Slurm

El plugin SPANK conecta QRMI con Slurm: añade la opción `--qpu` a los trabajos,
con la lista de recursos cuánticos que usarán.

El administrador define los recursos en `qrmi_config.json`: cada uno tiene un
nombre, un tipo (acceso directo, el servicio de IBM o Pasqal) y las variables de
entorno con los puntos de acceso y credenciales. Y en `slurm.conf` asigna los
QPUs a los nodos como recursos genéricos.

```text
// qrmi_config.json (administrador)
{"resources": [{"name": "ibm_fez", "type": "qiskit-runtime-service",
                "environment": {...}}]}
# slurm.conf
GresTypes=qpu,name
NodeName=node[1-5000] Gres=qpu,name:ibm_fez
```

Un detalle: con el servicio de IBM se abre una sesión; si tu plan no las admite,
como Open, el recurso se configura en modo lote con
`QRMI_IBM_QRS_SESSION_MODE="batch"` en su `environment`.

## Pedir QPUs en un trabajo

Como usuario, pides QPUs en tu script igual que pides CPUs: con `--gres=qpu` y
la cantidad, y la opción `--qpu` con los nombres. Puedes pedir varios, incluso
de distintos tipos: uno local y dos de IBM.

```sh
#SBATCH --time=100
#SBATCH --gres=qpu:3
#SBATCH --qpu=my_local_qpu,ibm_fez,ibm_marrakesh
srun python mi_programa.py
```

La idea es que tu código no dependa de un backend concreto: la elección del QPU
queda en la definición del recurso, y el trabajo recibe lo que el plugin le deja
en el entorno.

### Antes de lanzar el trabajo, apuesta

El script pide tres QPUs, pero el administrador solo definió dos en
`qrmi_config.json`: `my_local_qpu`, de acceso directo, e `ibm_fez`, del servicio
de IBM. No hay ninguna entrada para `ibm_marrakesh`. Dentro del trabajo, ¿qué
valdrá la variable `SLURM_JOB_QPU_RESOURCES`?

<details>
<summary>Resultado</summary>

`my_local_qpu,ibm_fez`. El plugin lista los recursos que sí están definidos, en
el orden pedido; `ibm_marrakesh` desaparece, sin error.

</details>

## Lo que ve el trabajo

El plugin deja las variables de entorno dentro del trabajo:
`SLURM_JOB_QPU_RESOURCES` lista los recursos definidos y `SLURM_JOB_QPU_TYPES`
da el tipo de cada uno, en el mismo orden. Cada variable del `environment` de un
recurso llega con el nombre del recurso como prefijo:
`ibm_fez_QRMI_IBM_QRS_SESSION_MODE`.

```sh
echo $SLURM_JOB_QPU_RESOURCES
echo $SLURM_JOB_QPU_TYPES
```

```text
my_local_qpu,ibm_fez
direct-access,qiskit-runtime-service
```

Por eso conviene que tu programa lea la variable en lugar de fijar el nombre del
QPU.

**Piensa.** Un script pide `--qpu=ibm_kyiv`, que no está en `qrmi_config.json`.
¿Qué pasa?

<details>
<summary>Respuesta</summary>

La especificación se ignora: solo se usan los recursos definidos por el
administrador. No hay descarga ni elección automática.

</details>

## La aplicación

En la aplicación, `QRMIService` te da los recursos asignados al trabajo. Tomas
uno, obtienes su backend para transpilar y ejecutas con la primitiva `SamplerV2`
de QRMI, igual que con las de IBM. Si algo falla, `task_logs` da los registros
de la tarea.

```python no-run
from qrmi.primitives import QRMIService
from qrmi.primitives.ibm import SamplerV2, get_backend

service = QRMIService()
qrmi = service.resources()[0]
backend = get_backend(qrmi)
isa_circuit = generate_preset_pass_manager(1, backend=backend).run(circuit)
job = SamplerV2(qrmi, options={}).run([isa_circuit])
print(job.result()[0].data.meas.get_counts())
# si falla: qrmi.task_logs(job.job_id())
```

## Tu turno

Tres ejercicios que repiten en Python lo que hace el plugin: cruzar lo que pide
el script con lo que define el administrador, añadir `ibm_marrakesh` a la
configuración en modo lote y calcular las variables de entorno que recibe el
trabajo.

```sh
rising pull qiskit/8.31
cd 8.31-qpus-recibidos
rising watch
```

Los otros dos son `qiskit/8.32` y `qiskit/8.33`.

## Para pensar

- Un nombre de QPU mal escrito en `--qpu` se ignora sin error. ¿Qué ventaja
  tiene eso para el centro y qué riesgo corre quien envía el trabajo?
- ¿Por qué conviene que la aplicación lea `SLURM_JOB_QPU_RESOURCES` en lugar de
  fijar el nombre del backend en el código?

## Resumen

- QRMI: capa ligera e independiente del fabricante para acceder a QPUs desde HPC
  (Rust, con interfaces de C y Python, y `task-runner`).
- El plugin SPANK lo integra en Slurm: `#SBATCH --qpu=...`.
- El administrador define recursos en `qrmi_config.json` y `slurm.conf`; el
  usuario los pide con `--gres=qpu:N`.
- El trabajo recibe `SLURM_JOB_QPU_RESOURCES`, `SLURM_JOB_QPU_TYPES` y las
  variables de cada recurso con su nombre como prefijo.
- La aplicación usa `QRMIService().resources()` y las primitivas de QRMI;
  `RUST_LOG` controla los registros.

Para seguir por tu cuenta:

- Lee los
  [ejemplos de QRMI](https://github.com/qiskit-community/qrmi/tree/main/examples/qiskit_primitives/)
  para IBM y Pasqal.
- Guías originales: [qrmi](https://quantum.cloud.ibm.com/docs/en/guides/qrmi),
  [slurm-plugin](https://quantum.cloud.ibm.com/docs/en/guides/slurm-plugin) y
  [slurm-hpc-ux](https://quantum.cloud.ibm.com/docs/en/guides/slurm-hpc-ux).
