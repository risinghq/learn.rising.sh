# IBM Cloud account, plans and credentials

To run on IBM processors you need an IBM Cloud account. This page covers the
pieces of access, how to store credentials safely and the plans, with their ways
of limiting spend.

You can read it all without an account: the blocks that talk to the service are
marked `no-run`.

## The pieces of access

Inside the account you create **instances**: each one gives access to the
quantum services and is identified by a **CRN** (Cloud Resource Name). Your
account also has an **API key**, also called a token, of 44 characters. Qiskit
uses it to authenticate.

You sign in to IBM Quantum Platform with an IBMid or a Google account. Those
credentials are not the ones of the IBM Cloud account. In the header you pick
the account and the region: `us-east` or `eu-de`. The region decides where your
jobs run and where their data is stored. The same key gives access to both, but
you only see the instances of the region you are in.

## Save the credentials

On a trusted machine, such as your laptop, the recommended way is to save the
credentials once with `save_account`:

- `token`: the API key.
- `instance`: optional; the CRN or the name of the instance.
- `name`: a name for this set of credentials.
- `set_as_default`: marks it as the default.
- `overwrite`: allows replacing a saved set with the same name.

If you do not give an instance, you can set filters for automatic selection:
`plans_preference`, `region` and `tags`.

The credentials are stored in `~/.qiskit/qiskit-ibm.json`; do not edit it by
hand. This example saves them in a temporary file, with a fake key:

```python
import json
import tempfile
from qiskit_ibm_runtime import QiskitRuntimeService

with tempfile.TemporaryDirectory() as folder:
    path = f"{folder}/qiskit-ibm.json"
    QiskitRuntimeService.save_account(
        token="k" * 44,  # a practice key
        instance="crn:v1:bluemix:public:quantum-computing:us-east:a/practica:curso::",
        name="personal",
        set_as_default=True,
        filename=path,
    )
    print(sorted(QiskitRuntimeService.saved_accounts(filename=path)))
    print(json.loads(open(path).read())["personal"]["token"][:8], "…")
```

```text
['personal']
kkkkkkkk …
```

The key stays in the file **unencrypted**. Protect the file the way you protect
the key: do not push it to a repository and do not share it.

## Load the service

After that, whenever you need it, `QiskitRuntimeService()` with no arguments is
enough: it loads the default credentials. With `name` you pick another saved
set:

```python no-run
service = QiskitRuntimeService()  # default credentials
service = QiskitRuntimeService(name="my-account")  # another saved set
service = QiskitRuntimeService(token="<KEY>", instance="<CRN>")
service = QiskitRuntimeService(channel="local")  # local tests
print(service.active_instance())
```

There are subtle rules. If you give `token` and `name` together, the `token` is
ignored and the saved account is used. If you give `name` and `instance`, it
tries that instance with that account. And if you saved several without marking
any as default, the one that comes last in alphabetical order is used. For local
tests there is `channel="local"`, which needs no credentials.

A frequent error: a `401 Unauthorized` probably means you used a bearer token,
from the REST API, instead of your API key.

### Before you pick an instance, bet

You have two instances with the same key: A, on the Open plan, free, and B,
paid. You ask for a processor that only the paid instance can access, without
naming any instance. Which one will the service use?

<details>
<summary>Result</summary>

B: the only one that can use that processor, even though it costs money.

</details>

## Automatic instance selection

If you give the key but not the instance, the service picks the best fit for
what you ask, in this order:

1. If you only have access to one instance, that one.
2. If the saved credentials include an instance, that one.
3. If several instances can use the requested processor, your plan preference
   decides; by default, the free ones first.
4. If only one can use it, that one is chosen, even if it is paid.

The chosen instance appears in a warning, and `service.active_instance()` shows
it to you.

## Public machines

On a machine that is not yours, a public computer for example, the best choice
is not to run code. If you must, pass the key directly when you create the
service, without `save_account`. When you finish, delete it on the API keys page
and create a new one.

```python no-run
service = QiskitRuntimeService(token="<KEY>", instance="<CRN>")  # not saved
```

Golden rule: never put your key in source code, in a notebook or in a
repository. If it leaks, revoke it at once.

**Think.** Which credentials does
`QiskitRuntimeService(token="token_B", name="account_A")` use?

<details data-kind="written" data-id="name-wins">
<summary>Answer</summary>

The ones saved as `account_A`: when `name` is present, the `token` is ignored.

- It uses the credentials saved as `account_A`.
- The `token` argument is ignored when `name` is present.

</details>

## The plans

IBM Quantum Platform has a free plan and several paid ones:

| Plan          | What it offers                                                  |
| ------------- | --------------------------------------------------------------- |
| Open          | free · 10 min of QPU per 28 days · `us-east` only · no sessions |
| Pay-As-You-Go | you pay for what you use                                        |
| Flex          | 400 min or more prepaid, valid for one year                     |
| Premium       | enterprise subscription · Qiskit Functions                      |
| On-Prem       | dedicated system at your site, maintained by IBM                |

Since March 2026, active users of the Open plan can add 180 more minutes for one
year. On Flex you buy minutes in advance and split them among instances.

### Before you spend, bet

You already pay per use and you set a cost limit on the instance. A long job is
running and, halfway through, the spend reaches the limit. What happens to that
job?

<details>
<summary>Result</summary>

Jobs in progress are cancelled, with the reason "Ran too long", and no new job
starts until you raise the limit.

</details>

## Control the spend

To move from the Open plan to Pay-As-You-Go, you upgrade your IBM Cloud account
with a card and create an instance of that plan. Nothing is charged until you
send jobs with it.

The first thing to do is set a cost limit on the instance: from the instances
page, the API or the IBM Cloud command line. It is set in dollars and converted
to execution seconds. Careful: usage is reported every so often, so a job can go
a little over the limit, and that is billed too.

For teachers there are Classroom accounts: an Open plan for each student, no
card, managed by the teacher.

## What ten minutes buy

Ten minutes sound like very little. How much they give depends on how you pack
the work. Each job pays about 2 seconds of overhead, and each run of a small
circuit takes about 253 µs, almost all of it waiting between runs. With 1000
runs per circuit:

```python
overhead = 2.0  # seconds per job
run = 253e-6  # seconds per run of a small circuit
budget = 10 * 60

for circuits in (1, 10, 100):
    job = overhead + circuits * 1000 * run
    jobs = int(budget / job)
    print(f"{circuits:3} per job: {job:5.2f} s, {jobs * circuits} circuits in total")
```

```text
  1 per job:  2.25 s, 266 circuits in total
 10 per job:  4.53 s, 1320 circuits in total
100 per job: 27.30 s, 2100 circuits in total
```

The same ten minutes give eight times more results when the circuits travel
together. The page on queues and costs explains where each number comes from.

## What goes wrong

**Other users of the machine can read your key.** The file is created with the
usual permissions, and on most Linux systems those let everyone read it. Close
it to the others:

```python
import os

with tempfile.TemporaryDirectory() as folder:
    path = f"{folder}/qiskit-ibm.json"
    QiskitRuntimeService.save_account(token="k" * 44, filename=path)
    print("others can read it:", bool(os.stat(path).st_mode & 0o004))
    os.chmod(path, 0o600)
    print("after chmod:", bool(os.stat(path).st_mode & 0o004))
```

```text
others can read it: True
after chmod: False
```

For your real file, the command is `chmod 600 ~/.qiskit/qiskit-ibm.json`.

**You save a new key and the program stops.** `save_account` does not replace a
saved set unless you ask:

```python
from qiskit_ibm_runtime.accounts import AccountAlreadyExistsError

with tempfile.TemporaryDirectory() as folder:
    path = f"{folder}/qiskit-ibm.json"
    QiskitRuntimeService.save_account(token="k" * 44, name="lab", filename=path)
    try:
        QiskitRuntimeService.save_account(token="n" * 44, name="lab", filename=path)
    except AccountAlreadyExistsError:
        print("the old key is still there")
    QiskitRuntimeService.save_account(token="n" * 44, name="lab", filename=path, overwrite=True)
    print(json.loads(open(path).read())["lab"]["token"][:4])
```

```text
the old key is still there
nnnn
```

**You delete the key from the code and think it is gone.** Git keeps every
commit, so the key is still in the history. Revoke it first; clean the
repository later.

**Your instance does not appear.** You may be looking at the other region. An
instance in `eu-de` is not listed while you are in `us-east`.

**A paid instance runs a test.** You did not name an instance, and only the paid
one could use the processor. Give `instance` every time money is involved.

```exercise
save-account
default-account
free-minutes
find-keys
```

## To think about

- Your API key leaks in a public repository. Describe, step by step, what you
  would do and in which order.
- Your project runs on a real QPU with a budget of one minute. Which plan would
  you use and which limit would you set before sending anything?

## Summary

- IBM Cloud account → instance (CRN) + API key of 44 characters.
- `save_account()` on trusted machines; the key stays in the file unencrypted.
  On public machines, pass the key by hand and delete it afterwards.
- Automatic instance selection with `plans_preference`, `region` and `tags`.
- Plans: Open (10 min/28 days), Pay-As-You-Go, Flex (≥ 400 min), Premium,
  On-Prem. If you pay, set a cost limit.

To go further on your own:

- Create your account on [IBM Quantum Platform](https://quantum.cloud.ibm.com),
  an instance of the Open plan, and save your credentials with `save_account`.
- Run `QiskitRuntimeService().backends()` and note which processors you can use.
- Original guides:
  [cloud-setup](https://quantum.cloud.ibm.com/docs/en/guides/cloud-setup) ·
  [cloud-setup-invited](https://quantum.cloud.ibm.com/docs/en/guides/cloud-setup-invited)
  ·
  [cloud-setup-untrusted](https://quantum.cloud.ibm.com/docs/en/guides/cloud-setup-untrusted)
  ·
  [save-credentials](https://quantum.cloud.ibm.com/docs/en/guides/save-credentials)
  ·
  [initialize-account](https://quantum.cloud.ibm.com/docs/en/guides/initialize-account)
  ·
  [classroom-accounts](https://quantum.cloud.ibm.com/docs/en/guides/classroom-accounts)
  ·
  [plans-overview](https://quantum.cloud.ibm.com/docs/en/guides/plans-overview)
  ·
  [upgrade-from-open](https://quantum.cloud.ibm.com/docs/en/guides/upgrade-from-open)
  · [manage-cost](https://quantum.cloud.ibm.com/docs/en/guides/manage-cost).
