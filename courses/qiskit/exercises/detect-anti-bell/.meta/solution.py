def is_anti_bell(code):
    import numpy as np
    from qiskit.quantum_info import Statevector

    namespace = {}
    try:
        exec(code, namespace)
        state = Statevector(namespace["anti_bell"]())
    except Exception:
        return False
    target = Statevector(np.array([0, 1, 1, 0]) / np.sqrt(2))
    return bool(state.equiv(target))
