# Variables de entorno de Slurm

Escribe `entorno(qpu, config)`: `qpu` es el texto de `--qpu`. Devuelve un
diccionario con `SLURM_JOB_QPU_RESOURCES` (los nombres definidos, en el orden
pedido), `SLURM_JOB_QPU_TYPES` (el tipo de cada uno), ambas separadas por comas,
y cada variable del `environment` de un recurso con el nombre del recurso como
prefijo, como `ibm_fez_QRMI_IBM_QRS_SESSION_MODE`.
