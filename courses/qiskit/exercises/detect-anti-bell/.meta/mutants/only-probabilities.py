def is_anti_bell(code):
    from qiskit.quantum_info import Statevector

    namespace = {}
    try:
        exec(code, namespace)
        probs = Statevector(namespace["anti_bell"]()).probabilities_dict()
    except Exception:
        return False
    return {k: round(v, 3) for k, v in probs.items()} == {"01": 0.5, "10": 0.5}
