from qiskit import qasm2

legacy_program = """
OPENQASM 2.0;
include "qelib1.inc";
qreg q[2];
rxx(0.5) q[0], q[1];
"""

try:
    legacy = qasm2.loads(legacy_program, custom_instructions=qasm2.LEGACY_CUSTOM_INSTRUCTIONS)
except qasm2.QASM2ParseError as error:
    legacy = None
    print("Import error:", str(error).splitlines()[0])

print(legacy)
