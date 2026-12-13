# Milestone 6: correct with TREX

Fix `trex(n, J, h, dt, steps, shots)`. It measures the chain with every pattern
of `X` flips before the readout, and also an empty calibration circuit with the
same flips. Today it returns the measured mean without correcting the readout
bias.
