from importlib.metadata import version


def cite_program(name, package, year):
    return f"IBM Quantum ({year}). {name} (Version {version(package)}) [computer software]. https://quantum.cloud.ibm.com/"
