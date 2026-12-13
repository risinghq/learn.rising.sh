# Slurm environment variables

Write `environment(qpu, config)`. `qpu` is the text of `--qpu`. Return a
dictionary with:

- `SLURM_JOB_QPU_RESOURCES`: the defined names, in the requested order.
- `SLURM_JOB_QPU_TYPES`: the type of each one. Both values are separated by
  commas.
- Each variable of a resource's `environment`, with the resource name as a
  prefix, such as `ibm_fez_QRMI_IBM_QRS_SESSION_MODE`.
