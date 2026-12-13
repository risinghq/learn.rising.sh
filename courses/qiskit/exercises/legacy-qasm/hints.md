# Hints

1. The legacy exporter assumes `qelib1.inc` provides `rxx`, but it does not.
2. `qasm2.loads` has a `custom_instructions` argument to declare the gates the
   program does not define.
3. The `qasm2` module itself ships the list of gates of the legacy exporters;
   look for it with `dir(qasm2)`.
