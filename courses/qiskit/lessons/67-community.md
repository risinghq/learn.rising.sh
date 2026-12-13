# Support, FAQ and open source

You will see where to ask for help depending on your plan, some frequently asked
questions, how to cite Qiskit and QPUs in your research and how to take part in
the open source community.

This is the last lesson of the course. You do not need an account: simulated
backends are enough to write the citations.

## Asking for help

| Need                      | Where                         |
| ------------------------- | ----------------------------- |
| technical support (plans) | IBM Cloud Support Center      |
| community help            | Qiskit Slack · Stack Exchange |
| bugs and proposals        | GitHub issues                 |

With any plan, except trial accounts, questions go to the IBM Cloud support
center, by opening a case about Quantum Compute: job errors, platform problems,
questions about Qiskit or quantum computing. For community help there is the
Qiskit Slack, with topic channels, and the quantum computing Stack Exchange. And
to report bugs or request features, the GitHub issues of each repository: the
SDK, the client, Serverless or the AI transpiler.

## Account problems

If you cannot create an account, open an account verification case. If your
country does not allow personal accounts, you can use the documentation and the
courses without an account, an academic SkillsBuild account if you are a student
or teacher, or a thirty-day trial account. If you see that your account is
inactive, check in IBM Cloud whether you have pending steps. And if you were
invited to an account, accepting the invitation is enough, with no billing
details.

## Frequently asked questions

| Question                             | Answer                                   |
| ------------------------------------ | ---------------------------------------- |
| Open with a card: do they charge me? | no, except with a Pay-As-You-Go instance |
| API key vs API token?                | the same (bearer: temporary)             |
| must I use my region?                | no · Open only in `us-east`              |
| proxy?                               | yes, client ≥ 0.44                       |
| Aer?                                 | `pip install qiskit-aer` separately      |

## Citing in your research

### Before citing, place a bet

You write a paper and ran your experiment on the `ibm_fez` QPU. What data about
the QPU must the citation carry?

<details>
<summary>Result</summary>

Its unique name and, optionally, its version; it is also good to name the
processor type.

</details>

If you use Qiskit in a paper, cite it with the BibTeX file of the repository.
For IBM systems an acknowledgment is recommended, and citing IBM Quantum with
its address and the year:

```text
We acknowledge the use of IBM Quantum services for this work. The views
expressed are those of the authors, and do not reflect the official policy
or position of IBM or the IBM Quantum team.
```

QPUs are cited by their unique name, optionally with the version, and it is good
to mention the processor type. All three come from a backend: `name`,
`backend_version` and `processor_type["family"]`.

```python
from qiskit_ibm_runtime.fake_provider import FakeFez, FakeSherbrooke


def cite_qpu(backend):
    family = backend.processor_type["family"]
    return (
        f"In this paper we used `{backend.name}` (v{backend.backend_version}), "
        f"an IBM Quantum {family} processor."
    )


print(cite_qpu(FakeFez()))
print(cite_qpu(FakeSherbrooke()))
```

```text
In this paper we used `fake_fez` (v1.2.8), an IBM Quantum Heron processor.
In this paper we used `fake_sherbrooke` (v1.6.58), an IBM Quantum Eagle processor.
```

For the software version, do not type it by hand: `version` from
`importlib.metadata` reads it from the installed package.

```python
from importlib.metadata import version

print(
    f"IBM Quantum (2026). Qiskit IBM Runtime (Version "
    f"{version('qiskit-ibm-runtime')}) [computer software]. "
    f"https://quantum.cloud.ibm.com/"
)
```

```text
IBM Quantum (2026). Qiskit IBM Runtime (Version 0.51.0) [computer software]. https://quantum.cloud.ibm.com/
```

## Open source

Since 2016, IBM Quantum opened access to quantum computers in the cloud and
released key parts of its software as open source, starting with Qiskit, today
the most used quantum computing framework. You can contribute in many ways: code
through pull requests, documentation, or helping others on Slack. To contribute
code you sign a contributor license agreement.

## Code of conduct

The Qiskit community has a code of conduct: treat everyone with respect and
dignity, without harassment, regardless of age, appearance, disability,
ethnicity, gender identity, level of experience, nationality, religion or
orientation. It applies online and in person.

| Yes                                  | No                                         |
| ------------------------------------ | ------------------------------------------ |
| inclusive language, respect, empathy | harassment, insults, sexualized images     |
| accept constructive criticism        | publish other people's private information |
| collaborate before confronting       | even if said "as a joke"                   |

**Think.** You found a reproducible bug in the transpiler of the Qiskit SDK.
Where do you report it?

<details>
<summary>Answer</summary>

As an issue at github.com/Qiskit/qiskit. IBM support is for your account and
your jobs; SDK bugs go to GitHub, where others can reproduce and follow them.

</details>

## Your turn

Three exercises with simulated backends: write the citation of an IBM Quantum
program with the installed version, make the citation of a QPU work for any
processor family and put together the full citations section of a paper.

```exercise
cite-program
cite-qpu
citations-section
```

## Your project: the final report

The last milestone brings together what you need to write a reproducible report.
You recompute the magnetization of your spin chain:

$$M(t) = \frac{1}{N}\sum_i \langle Z_i \rangle$$

with the exact curve, the Trotter steps and the simulation with the noise of
`FakeFez`. You choose how many steps to use, balancing the error against the
depth of the transpiled circuit. And you write the report: parameters, results
table, software versions and the citation of Qiskit and of the QPU. With the
same seeds, anyone gets the same numbers.

## To think about

- What does an outside person need to reproduce your report a year from now?
  Make a list and mark which part your code already includes.
- Someone asks you for help on Slack with an error. What data would you include
  when asking, or when opening an issue, so the community can reproduce it?

## Summary

- Support: cases in IBM Cloud Support Center; community: Qiskit Slack and Stack
  Exchange; bugs and proposals: GitHub issues.
- Cite Qiskit with its BibTeX and QPUs by name and version, mentioning the
  processor.
- Open source since 2016; contribute through pull requests, documentation or
  help on Slack.
- Code of conduct: respect, inclusion and collaboration.

To continue on your own:

- Join the [Qiskit Slack](https://qisk.it/join-slack) and find the channel of
  your favorite topic.
- Look on GitHub for a Qiskit issue with the "good first issue" label.
- Original guides:
  [support](https://quantum.cloud.ibm.com/docs/en/guides/support),
  [faq](https://quantum.cloud.ibm.com/docs/en/guides/faq),
  [open-source](https://quantum.cloud.ibm.com/docs/en/guides/open-source) and
  [code-of-conduct](https://quantum.cloud.ibm.com/docs/en/guides/code-of-conduct).
