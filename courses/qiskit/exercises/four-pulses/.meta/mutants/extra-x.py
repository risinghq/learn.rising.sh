from qiskit import QuantumCircuit, transpile
from qiskit.circuit.library import XGate
from qiskit.quantum_info import Operator
from qiskit.transpiler import PassManager
from qiskit.transpiler.passes import ALAPScheduleAnalysis, PadDynamicalDecoupling
from qiskit_ibm_runtime.fake_provider import FakeManilaV2

fake = FakeManilaV2()
logical = QuantumCircuit(3)
logical.h(0)
for _ in range(3):
    logical.cx(0, 1)
logical.cx(1, 2)
logical.h(2)
isa = transpile(logical, fake, optimization_level=0, initial_layout=[0, 1, 2], seed_transpiler=1)


def with_dd(sequence):
    """Schedules the circuit and fills the idle gaps with the sequence."""
    pm = PassManager(
        [
            ALAPScheduleAnalysis(target=fake.target),
            PadDynamicalDecoupling(target=fake.target, dd_sequence=sequence),
        ]
    )
    return pm.run(isa)


def x_pulses(qc):
    return sum(1 for inst in qc.data if inst.operation.name == "x")


base = x_pulses(with_dd([XGate(), XGate()])) - x_pulses(isa)

sequence = [XGate(), XGate(), XGate(), XGate()]
with_sequence = with_dd(sequence)
with_sequence.x(0)
sequence_pulses = x_pulses(with_sequence) - x_pulses(isa)
print(f"with XX: {base} pulses · with your sequence: {sequence_pulses}")
print("same operation:", Operator(isa).equiv(Operator(with_sequence)))
