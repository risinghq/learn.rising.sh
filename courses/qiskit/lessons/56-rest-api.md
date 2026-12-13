# The REST API

Everything Qiskit does with the IBM service goes through a REST API. You can use
it directly, from any language or environment. The examples here use the Python
`requests` module, but `curl` or JavaScript would work too.

No section asks for an account: the blocks that talk to the service are marked
`no-run`, and the ones that prepare the body of a job or read results run on
your machine.

## The bearer token

The first step turns your API key into a **bearer token** from the IBM Cloud
identity service, IAM. It is a temporary credential: it lasts one hour at most.

```sh
$ curl -X POST 'https://iam.cloud.ibm.com/identity/token' \
    -H 'Content-Type: application/x-www-form-urlencoded' \
    -d 'grant_type=urn:ibm:params:oauth:grant-type:apikey&apikey=MY_KEY'
```

```text
{"access_token": "eyJhbGciOiJIUz…", "token_type": "Bearer", "expires_in": 3600}
```

## Authenticate requests

Each request carries two headers: `Authorization`, with `Bearer` and the token,
and `Service-CRN`, with the CRN of your instance.

In a trusted environment, store the key in an environment variable,
`IQP_API_TOKEN`, and read it with `os.environ`. It is still plain text on your
machine, so protect it. For example, a GET request to the `usage` route returns
your consumption:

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

## An Estimator job

To send a job, POST to the `jobs` route. The body carries the `program_id`,
`estimator` or `sampler`, the name of the `backend`, and the PUBs in `params`.

Each PUB is a list: the circuit as OpenQASM 3 text, already transpiled; the
observables, as a dictionary from Pauli string to coefficient; and the
parameters, or `None`. Options go in `params.options`, with the same names as in
Qiskit: `resilience` with ZNE, `dynamical_decoupling` or `twirling`. The
response carries the job `id`:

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

## A Sampler job

A Sampler job is sent the same way, with `program_id: "sampler"`. Its PUB is
`[circuit, parameters, shots]`: a circuit without parameters carries `None` in
the second position.

We build the full body without sending it, transpiling for a fake backend and
exporting to OpenQASM 3:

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

sampler_body = {
    "program_id": "sampler",
    "backend": "ibm_fez",
    "params": {"pubs": [[qasm, None, 500]]},
}
print(json.dumps(sampler_body["params"]["pubs"][0][1:]))
```

```text
[null, 500]
```

### Before you read the results, bet

The Sampler job finished and we ask for its results with a GET. The response is
a JSON with the data of register `c`, in `results[0]["data"]["c"]`. A shot
measured as `10` in the register: how does it arrive inside `samples`?

<details>
<summary>Result</summary>

As the hexadecimal `'0x2'`: each shot is an integer in hexadecimal, not a bit
string.

</details>

## Status and results

With the `id`, `GET /jobs/<id>` gives the status and `GET /jobs/<id>/results`
gives the results in JSON:

```python no-run
state = requests.get(f"{url}/{job_id}", headers=headers).json()["state"]
results = requests.get(f"{url}/{job_id}/results", headers=headers).json()["results"]
```

For Estimator you get `evs`, `stds` and `ensemble_standard_error`, plus the
metadata. For Sampler, the data of register `c` comes as `samples`: each shot is
a hexadecimal number:

```text
Estimator: [{'data': {'evs': 0.7429, 'stds': 0.0299, 'ensemble_standard_error': 0.0326}, …}]
Sampler:   results[0]['data']['c']['samples'] → ['0x3', '0x0', '0x2', '0x1', …]
```

`0x3` is `11` in binary. To count with `get_counts` you have to convert each
hexadecimal to a bit string and pad with zeros up to the width of the register:

```python
samples = ["0x3", "0x0", "0x2", "0x1"]
counts = {}
for h in samples:
    bits = format(int(h, 16), "b").zfill(2)
    counts[bits] = counts.get(bits, 0) + 1
print(dict(sorted(counts.items())))
```

```text
{'00': 1, '01': 1, '10': 1, '11': 1}
```

**Think.** Which bit string is `'0x2'` in a register of 2 bits?

<details>
<summary>Answer</summary>

`'10'`: 2 in binary is `10`, bit 1 is 1 and bit 0 is 0. `'01'` would be `0x1`
and `'11'` would be `0x3`.

</details>

## Circuits with parameters

With parameters, the flow is: build and transpile the circuit in Qiskit, export
it with `qasm3.dumps`, where the parameters become inputs, and pass the values
in the PUB, as a list or as a dictionary from name to value, with the number of
shots at the end:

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
param_body = {
    "program_id": "sampler",
    "backend": "ibm_fez",
    "params": {"pubs": [[qasm_str, {"theta": 1.57, "phi": 3.14}, 500]]},
}
print(json.dumps(param_body["params"]["pubs"][0][1:]))
```

```text
[{"theta": 1.57, "phi": 3.14}, 500]
```

## Sessions and batches over REST

Sessions have their own route, `sessions`. A POST with the `backend` and
`mode: "dedicated"` creates a session and returns its `id`. Remember: the Open
plan does not allow sessions.

Each job you want inside it carries that `session_id` in its body. When you
finish, close it with `DELETE /sessions/<id>/close`: that shortens the wait of
other users. A batch is created the same way, with `mode: "batch"`:

```python no-run
r = requests.post(
    f"{base}/sessions", headers=headers, json={"backend": backend, "mode": "dedicated"}
)  # or "batch"
session_id = r.json()["id"]
job_input["session_id"] = session_id
requests.post(f"{base}/jobs", headers=headers, json=job_input)
requests.delete(f"{base}/sessions/{session_id}/close", headers=headers)
```

**Think.** Your REST script worked in the morning and in the afternoon every
request returns 401. What is the most likely cause?

<details>
<summary>Answer</summary>

The bearer token expired: it lasts one hour at most. Generate a new one from
your API key. The CRN of an instance does not change, and having your key
revoked is far less common.

</details>

## Your project: milestone V

With this you reach milestone five of the project: your first run on a real
quantum processor, with a budget of at most one minute of QPU. Before you send,
you estimate the QPU time with the formula from the queues and costs guide. The
practice runs on a fake processor, without an account, and its checks pass
there. A clearly marked switch sends the same job to real hardware with your
saved account, and it is only sent if you press the button and the estimate fits
the budget.

## Your turn

You prepare job bodies and read results, all on your machine, without sending
anything. The first builds the body of a Sampler job with a circuit in
OpenQASM 3. The second decodes the hexadecimal shots so the counts match. The
third builds the body of an Estimator job with its observable and its options.

```exercise
sampler-body
decode-samples
estimator-body
```

## To think about

- Your usage estimate for milestone V came out at several seconds. What would
  you change, and in which order, if it went over your one-minute budget?
- When you have the curve measured on a QPU, which part of the difference from
  the exact curve would you attribute to Trotter error and which to noise? How
  would you check it?

## Summary

- The API key is exchanged for an IAM bearer token, which lasts one hour at
  most.
- Each request carries `Authorization: Bearer …` and `Service-CRN`.
- `POST /v1/jobs` with `program_id` (`estimator`/`sampler`), `backend` and
  `params.pubs` in OpenQASM 3.
- Sampler returns the shots as hexadecimals; Estimator returns `evs` and `stds`.
- Sessions: `POST /v1/sessions` (`dedicated` or `batch`), `session_id` in each
  job and `DELETE …/close` when you finish.

To go further on your own:

- Write a script with `requests` that lists your recent jobs (see the
  [REST API reference](https://quantum.cloud.ibm.com/docs/en/api/qiskit-runtime-rest)).
- Export to OpenQASM 3 a circuit transpiled for a backend and send it as a
  Sampler job over REST.
- Original guides:
  [cloud-setup-rest-api](https://quantum.cloud.ibm.com/docs/en/guides/cloud-setup-rest-api)
  ·
  [estimator-rest-api](https://quantum.cloud.ibm.com/docs/en/guides/estimator-rest-api)
  ·
  [sampler-rest-api](https://quantum.cloud.ibm.com/docs/en/guides/sampler-rest-api)
  ·
  [execution-modes-rest-api](https://quantum.cloud.ibm.com/docs/en/guides/execution-modes-rest-api).
