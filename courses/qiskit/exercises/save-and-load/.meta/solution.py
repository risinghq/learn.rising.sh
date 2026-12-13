import json
import tempfile
from pathlib import Path

from qiskit import QuantumCircuit
from qiskit.primitives import StatevectorSampler
from qiskit_ibm_runtime import RuntimeDecoder, RuntimeEncoder


def roundtrip(seed):
    qc = QuantumCircuit(2)
    qc.h(0)
    qc.cx(0, 1)
    qc.measure_all()
    result = StatevectorSampler(seed=seed).run([qc]).result()
    with tempfile.TemporaryDirectory() as folder:
        path = Path(folder) / "result.json"
        with path.open("w") as file:
            json.dump(result, file, cls=RuntimeEncoder)
        with path.open() as file:
            loaded = json.load(file, cls=RuntimeDecoder)
    return type(loaded).__name__, loaded[0].data.meas.get_counts()
