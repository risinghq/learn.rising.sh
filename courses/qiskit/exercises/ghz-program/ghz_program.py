def ghz_program(n):
    qubits = ", ".join(f"q{k}" for k in range(n))
    # TODO: fill the body of the ghz gate: a Hadamard and n - 1 CNOTs
    return f"""OPENQASM 2.0;
include "qelib1.inc";
qreg q[{n}];
gate ghz {qubits} {{ }}
ghz {", ".join(f"q[{k}]" for k in range(n))};
"""
