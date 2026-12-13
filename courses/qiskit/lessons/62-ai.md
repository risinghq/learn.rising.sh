# AI for programming with Qiskit

There are code models trained on Qiskit material, MCP servers that connect an
assistant to the documentation and the runtime, and skills with reusable
instructions. You will see how those models are tested and how you use these
tools in your editor.

You need to know how to write a Qiskit circuit and what the Bell state is. You
do not need any account: the exercises work with code that is already written,
like the tasks in the benchmark.

## Qiskit Code Assistant

Qiskit Code Assistant is a model trained on Qiskit material to write and explain
its code. There are several, each trained on a different version, and they are
downloaded from Hugging Face in several formats, with quantized GGUF versions
for laptops.

| Model                          | Parameters | Qiskit |
| ------------------------------ | ---------- | ------ |
| `mistral-small-3.2-24b-qiskit` | 24 B       | 2.2    |
| `Qwen2.5-Coder-14B-Qiskit`     | 14 B       | 2.0    |
| `granite-3.3-8b-qiskit`        | 8 B        | 2.0    |

## The benchmark: Qiskit HumanEval

To measure these models there is a benchmark of about one hundred and fifty
small tasks, with Qiskit functions evaluated by tests. The hard half, QHE Hard,
hides the imports: the model has to solve it without knowing which modules it
was given.

### Before looking at the results, place a bet

The three models were tested on QHE and on its Hard version. One of them scores
much higher than the others on Hard. Which do you think it is: the 24 B, the 14
B or the 8 B?

<details>
<summary>Result</summary>

The 24 B Mistral, by a wide margin: 32.45 on Hard, against 25.17 for Qwen and
14.57 for Granite. But Qwen beats it on the normal one.

</details>

| Model   | QHE Hard | QHE   |
| ------- | -------- | ----- |
| Mistral | 32.45    | 47.02 |
| Qwen    | 25.17    | 49.01 |
| Granite | 14.57    | 27.15 |

The lesson: size does not decide alone, and each model knows a different version
of Qiskit.

## Run it on your machine

With Ollama, downloading and trying the model is one line per variant: with
`q2_K` as the tag you can query the exact version, or the alternative tag for
the large context. `ollama ps` shows what is running, `ollama list` what is
downloaded and `ollama rm` deletes.

```sh
ollama run hf.co/Qiskit/mistral-small-3.2-24b-qiskit-GGUF:Q2_K
ollama run hf.co/Qiskit/mistral-small-3.2-24b-qiskit:F16@16384
ollama ps
```

There are also inference servers such as `llama.cpp`. And in the editor: VS Code
with the Continue extension, JupyterLab with Jupyter AI (`%%ai` cells), or the
terminal with OpenCode.

## MCP servers

MCP servers give your assistant tools: Qiskit tools, the runtime, the
documentation, the remote transpiler and the Qiskit Gym. The runtime server and
the transpiler server need credentials from your account.

| Server                             | Tools                     | Credentials |
| ---------------------------------- | ------------------------- | ----------- |
| `qiskit-mcp-server`                | create, transpile and run | no          |
| `qiskit-ibm-runtime-mcp-server`    | primitives on real QPUs   | yes         |
| `qiskit-docs-mcp-server`           | documentation search      | no          |
| `qiskit-ibm-transpiler-mcp-server` | AI transpiler passes      | yes         |
| `qiskit-gym-mcp-server`            | curated tasks             |             |

The configuration is pasted into the configuration file of your MCP client, a
JSON with the `mcpServers` list, and the servers that require an account read
the token from the `QISKIT_IBM_TOKEN` environment variable.

```json
{
  "mcpServers": {
    "qiskit": { "command": "uvx", "args": ["qiskit-mcp-server"] },
    "qiskit-docs": { "command": "uvx", "args": ["qiskit-docs-mcp-server"] },
    "qiskit-runtime": {
      "command": "uvx",
      "args": ["qiskit-ibm-runtime-mcp-server"],
      "env": { "QISKIT_IBM_TOKEN": "<YOUR_API_TOKEN>" }
    }
  }
}
```

After configuring them, the inspector lets you check that they work.

**Think.** You want your assistant to consult the Qiskit documentation while it
writes. Which server do you install?

<details>
<summary>Answer</summary>

`qiskit-docs-mcp-server`: it is the documentation search server and it asks for
no credentials.

</details>

## Skills

Skills are sets of reusable instructions that guide an assistant in a task, such
as migrating to the new version of `qiskit-ibm-runtime`.

## Evaluate what a model writes

The benchmark evaluates the generated code as any test would: it runs it and
checks the result. For a function that returns a circuit, it is enough to run
the code in its own namespace and compare the state it produces.

```python
import numpy as np
from qiskit.quantum_info import Statevector

code = """
from qiskit import QuantumCircuit

def anti_bell():
    qc = QuantumCircuit(2)
    qc.x(1)
    qc.h(0)
    qc.cx(0, 1)
    return qc
"""

namespace = {}
exec(code, namespace)
state = Statevector(namespace["anti_bell"]())
target = Statevector(np.array([0, 1, 1, 0]) / np.sqrt(2))
print(state.equiv(target))
```

```text
True
```

`exec` runs the text and leaves the functions in `namespace`, and `equiv`
compares states ignoring the global phase: two states that only differ by a
phase multiplying the whole vector are equivalent. A phase on a single term, on
the other hand, is relative and does tell states apart.

**Think.** Two circuits give the same probabilities when measured, but their
state differs in the phase of one term. Is that an error?

<details>
<summary>Answer</summary>

It depends on the phase. If it is a global phase, it multiplies the whole vector
and changes nothing observable: `equiv` treats them as equal. If it is relative,
it changes the interference and so the experiment.

</details>

## Your turn

Three exercises on how a model is evaluated: run its code with `exec` and catch
errors, fix a CNOT whose control is reversed, and detect a relative phase that
measurement does not see.

```exercise
grade-code
fix-bell-cnot
detect-anti-bell
```

## To think about

- What makes a model write a circuit well more: its size, the Qiskit version it
  was trained on, or the shape of the test? How would you check it?
- Running the code a model writes is a risky step. What precautions would you
  take before running it on your machine?

## Summary

- Qiskit Code Assistant: models trained on Qiskit material, open on Hugging Face
  with GGUF versions.
- Qiskit HumanEval measures their quality with test tasks; QHE Hard hides the
  imports.
- Ollama, `llama.cpp` or the editor (VS Code, JupyterLab, terminal) run the
  model locally.
- MCP servers connect the assistant to Qiskit tools, the runtime, the
  documentation and the transpiler.
- Skills guide the assistant in concrete tasks, such as migrating the client.

To continue on your own:

- Generate the GHZ state with the Mistral model from
  [Ollama](https://huggingface.co/Qiskit/mistral-small-3.2-24b-qiskit) and
  compare it with the exact state.
- Original guides:
  [qiskit-code-assistant](https://quantum.cloud.ibm.com/docs/en/guides/qiskit-code-assistant),
  [qiskit-code-assistant-local](https://quantum.cloud.ibm.com/docs/en/guides/qiskit-code-assistant-local),
  [qiskit-mcp-servers](https://quantum.cloud.ibm.com/docs/en/guides/qiskit-mcp-servers)
  and [ai-skills](https://quantum.cloud.ibm.com/docs/en/guides/ai-skills).
