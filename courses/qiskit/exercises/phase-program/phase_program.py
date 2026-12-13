def phase_program(angle):
    # TODO: replace the cz with a controlled phase of angle `angle`
    return """OPENQASM 2.0;
include "qelib1.inc";
qreg q[2];
h q[0];
h q[1];
cz q[0], q[1];
"""
