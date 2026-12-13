ACKNOWLEDGMENT = (
    "We acknowledge the use of IBM Quantum services for this work. The views expressed are those of the "
    "authors, and do not reflect the official policy or position of IBM or the IBM Quantum team."
)


def cite_qpu(backend):
    family = backend.processor_type["family"]
    return f"In this paper we used `{backend.name}` (v{backend.backend_version}), an IBM Quantum {family} processor."



def citations_section(backends, year):
    lines = [ACKNOWLEDGMENT]
    lines += [cite_qpu(backend) for backend in sorted(backends, key=lambda b: b.name)]
    lines.append(f"IBM Quantum. https://quantum.cloud.ibm.com/, {year}")
    return "\n".join(lines)
