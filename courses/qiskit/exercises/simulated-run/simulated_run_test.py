from qiskit import QuantumCircuit
from qiskit.primitives import BackendSamplerV2
from qiskit.transpiler import generate_preset_pass_manager

from simulated_run import SimulatedQPU


def counts(shots):
    backend = SimulatedQPU()
    ghz = QuantumCircuit(3)
    ghz.h(0)
    ghz.cx(0, 1)
    ghz.cx(1, 2)
    ghz.measure_all()
    isa = generate_preset_pass_manager(1, backend=backend, seed_transpiler=1).run(ghz)
    sampler = BackendSamplerV2(backend=backend, options={"default_shots": shots})
    try:
        return sampler.run([isa]).result()[0].data.meas.get_counts()
    except Exception:
        return {}


def test_ghz_only_gives_000_and_111():
    got = sorted(counts(500))
    assert got == ["000", "111"], f"With 500 shots, `run` produces the outcomes {got}."


def test_shots_reach_the_simulator():
    got = sum(counts(500).values())
    assert got == 500, f"With 500 shots, `run` produces {got} shots."
