from qiskit import QuantumCircuit, transpile
from qiskit.circuit import Measure, Parameter
from qiskit.circuit.library import CZGate, HGate, RZGate, SXGate, XGate
from qiskit.providers import BackendV2, Options
from qiskit.transpiler import InstructionProperties, Target


class MyBackend(BackendV2):
    def __init__(self):
        super().__init__(name="my_backend")
        self._target = Target("chain of 3", num_qubits=3)
        self._target.add_instruction(
            RZGate(Parameter("t")),
            {(q,): InstructionProperties(error=0.0, duration=0.0) for q in range(3)},
        )
        for gate in (XGate(), SXGate(), Measure()):
            self._target.add_instruction(gate, {(q,): None for q in range(3)})
        self._target.add_instruction(HGate(), {(1,): None})
        self._target.add_instruction(
            CZGate(),
            {(0, 1): InstructionProperties(error=5e-3), (1, 2): InstructionProperties(error=5e-3)},
        )

    @property
    def target(self):
        return self._target

    @property
    def max_circuits(self):
        return None

    @classmethod
    def _default_options(cls):
        return Options(shots=1024)

    def run(self, circuit, **kwargs):
        raise NotImplementedError


far_cx = QuantumCircuit(3)
far_cx.h(0)
far_cx.cx(0, 2)
print(sorted(transpile(far_cx, MyBackend(), seed_transpiler=1).count_ops()))
