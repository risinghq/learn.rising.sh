# HPC: QRMI and Slurm

In a supercomputing center, jobs are shared out by managers such as Slurm. The
QRMI interface lets you treat QPUs as one more resource. You will see how the
administrator configures it, how you request QPUs in a job and how your
application uses them.

You need to know the `Sampler` and `Estimator` primitives and transpilation to a
backend. You do not need Slurm or an account: the exercises repeat in Python
what the plugin does.

## QRMI

QRMI is a vendor-independent library: a light middle layer that hides the
complexity of controlling a quantum resource behind a simple set of operations:
acquire, run, query and release. It is written in Rust, with C and Python
interfaces, and works on several Linux distributions and on macOS. It includes
`task-runner`, a command-line tool to run quantum workloads.

```text
HPC application → QRMI (Rust · C · Python) → QPU (IBM · Pasqal · direct access)
```

## Build and debug

To build it, `cargo build --release` produces the Rust and C library, and
`maturin` produces the Python wheels, which you then install on the nodes with
`pip`.

To debug, the `RUST_LOG` environment variable controls the logs: `error`, `warn`
(the default), `info`, `debug` and `trace`, which shows even the HTTP
transactions.

```sh
cargo build --release
CARGO_TARGET_DIR=./target/release/maturin maturin build --release
pip install <wheel>
RUST_LOG=trace <your program with QRMI>
```

## The SPANK plugin for Slurm

The SPANK plugin connects QRMI with Slurm: it adds the `--qpu` option to jobs,
with the list of quantum resources they will use.

The administrator defines the resources in `qrmi_config.json`: each has a name,
a type (direct access, the IBM service or Pasqal) and the environment variables
with the access points and credentials. In `slurm.conf` the administrator
assigns the QPUs to the nodes as generic resources.

```text
// qrmi_config.json (administrator)
{"resources": [{"name": "ibm_fez", "type": "qiskit-runtime-service",
                "environment": {...}}]}
# slurm.conf
GresTypes=qpu,name
NodeName=node[1-5000] Gres=qpu,name:ibm_fez
```

One detail: with the IBM service a session is opened. If your plan does not
allow them, as with Open, the resource is configured in batch mode with
`QRMI_IBM_QRS_SESSION_MODE="batch"` in its `environment`.

## Request QPUs in a job

As a user, you request QPUs in your script the same way you request CPUs: with
`--gres=qpu` and the amount, and the `--qpu` option with the names. You can
request several, even of different types: one local and two from IBM.

```sh
#SBATCH --time=100
#SBATCH --gres=qpu:3
#SBATCH --qpu=my_local_qpu,ibm_fez,ibm_marrakesh
srun python my_program.py
```

The idea is that your code does not depend on one specific backend: the choice
of QPU stays in the resource definition, and the job receives what the plugin
leaves in its environment.

### Before launching the job, place a bet

The script requests three QPUs, but the administrator only defined two in
`qrmi_config.json`: `my_local_qpu`, direct access, and `ibm_fez`, from the IBM
service. There is no entry for `ibm_marrakesh`. Inside the job, what will the
variable `SLURM_JOB_QPU_RESOURCES` hold?

<details>
<summary>Result</summary>

`my_local_qpu,ibm_fez`. The plugin lists the resources that are defined, in the
order requested. `ibm_marrakesh` disappears, without an error.

</details>

## What the job sees

The plugin leaves the environment variables inside the job:
`SLURM_JOB_QPU_RESOURCES` lists the defined resources and `SLURM_JOB_QPU_TYPES`
gives the type of each one, in the same order. Each variable in a resource's
`environment` arrives with the resource name as a prefix:
`ibm_fez_QRMI_IBM_QRS_SESSION_MODE`.

```sh
echo $SLURM_JOB_QPU_RESOURCES
echo $SLURM_JOB_QPU_TYPES
```

```text
my_local_qpu,ibm_fez
direct-access,qiskit-runtime-service
```

That is why your program should read the variable instead of fixing the QPU
name.

**Think.** A script requests `--qpu=ibm_kyiv`, which is not in
`qrmi_config.json`. What happens?

<details>
<summary>Answer</summary>

The specification is ignored: only the resources defined by the administrator
are used. There is no download and no automatic choice.

</details>

## The application

In the application, `QRMIService` gives you the resources assigned to the job.
You take one, get its backend to transpile, and run with QRMI's `SamplerV2`
primitive, just like with IBM's. If something fails, `task_logs` gives the
task's logs.

```python no-run
from qrmi.primitives import QRMIService
from qrmi.primitives.ibm import SamplerV2, get_backend

service = QRMIService()
qrmi = service.resources()[0]
backend = get_backend(qrmi)
isa_circuit = generate_preset_pass_manager(1, backend=backend).run(circuit)
job = SamplerV2(qrmi, options={}).run([isa_circuit])
print(job.result()[0].data.meas.get_counts())
# if it fails: qrmi.task_logs(job.job_id())
```

## Your turn

Three exercises that repeat in Python what the plugin does: match what the
script requests against what the administrator defines, add `ibm_marrakesh` to
the configuration in batch mode, and compute the environment variables the job
receives.

```exercise
qpus-received
add-marrakesh
slurm-environment
```

## To think about

- A QPU name misspelled in `--qpu` is ignored without an error. What advantage
  does that give the center, and what risk does the person submitting the job
  run?
- Why should the application read `SLURM_JOB_QPU_RESOURCES` instead of fixing
  the backend name in the code?

## Summary

- QRMI: a light, vendor-independent layer to access QPUs from HPC (Rust, with C
  and Python interfaces, and `task-runner`).
- The SPANK plugin integrates it into Slurm: `#SBATCH --qpu=...`.
- The administrator defines resources in `qrmi_config.json` and `slurm.conf`;
  the user requests them with `--gres=qpu:N`.
- The job receives `SLURM_JOB_QPU_RESOURCES`, `SLURM_JOB_QPU_TYPES` and the
  variables of each resource with its name as a prefix.
- The application uses `QRMIService().resources()` and QRMI's primitives;
  `RUST_LOG` controls the logs.

To continue on your own:

- Read the
  [QRMI examples](https://github.com/qiskit-community/qrmi/tree/main/examples/qiskit_primitives/)
  for IBM and Pasqal.
- Original guides: [qrmi](https://quantum.cloud.ibm.com/docs/en/guides/qrmi),
  [slurm-plugin](https://quantum.cloud.ibm.com/docs/en/guides/slurm-plugin) and
  [slurm-hpc-ux](https://quantum.cloud.ibm.com/docs/en/guides/slurm-hpc-ux).
