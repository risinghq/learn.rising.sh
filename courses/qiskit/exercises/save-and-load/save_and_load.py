import json

from qiskit import QuantumCircuit
from qiskit.primitives import StatevectorSampler
from qiskit_ibm_runtime import RuntimeDecoder, RuntimeEncoder


def roundtrip(seed):
    qc = QuantumCircuit(2)
    qc.h(0)
    qc.cx(0, 1)
    qc.measure_all()
    result = StatevectorSampler(seed=seed).run([qc]).result()
    # TODO: save result with RuntimeEncoder and read it back with RuntimeDecoder.
    return None
