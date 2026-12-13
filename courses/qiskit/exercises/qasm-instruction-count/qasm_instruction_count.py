from qiskit import qasm2

program = """
OPENQASM 2.0;
include "qelib1.inc";
qreg q[2];
creg c[2];
h q[0];
cx q[0], q[1];
measure q -> c;
"""
imported = qasm2.loads(program)

prediction = None   # TODO: your bet: how many instructions does imported.data have?
# check it with print(len(imported.data)) and print(imported.count_ops())
