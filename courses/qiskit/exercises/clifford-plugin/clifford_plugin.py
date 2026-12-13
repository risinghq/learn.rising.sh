from qiskit import QuantumCircuit
from qiskit.quantum_info import Clifford, random_clifford
from qiskit.synthesis import synth_clifford_bm
from qiskit.transpiler import PassManager
from qiskit.transpiler.passes import HighLevelSynthesis
from qiskit.transpiler.passes.synthesis.high_level_synthesis import HLSConfig
from qiskit.transpiler.passes.synthesis.plugin import HighLevelSynthesisPlugin


class MyClifford(HighLevelSynthesisPlugin):
    def run(self, high_level_object, coupling_map=None, target=None, qubits=None, **options):
        return None  # TODO: synthesize with synth_clifford_bm if num_qubits <= 3


def synthesize(cl, methods):
    qc = QuantumCircuit(cl.num_qubits)
    qc.append(cl, range(cl.num_qubits))
    return PassManager([HighLevelSynthesis(hls_config=HLSConfig(clifford=methods))]).run(qc)


for n in (3, 4):
    print(n, "qubits:", dict(synthesize(random_clifford(n, seed=1), [(MyClifford(), {})]).count_ops()))
