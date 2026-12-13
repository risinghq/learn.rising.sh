from importlib.metadata import version


def cite_program(name, package, year):
    return f"IBM Quantum (2026). {name} (Version {version(package)}) [computer software]. https://quantum.cloud.ibm.com/"
