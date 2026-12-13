# Add Marrakesh

Write `with_marrakesh(config)`. Return a copy of `config` with one more
resource, `ibm_marrakesh`. Its type is `qiskit-runtime-service` and its
`environment` sets `QRMI_IBM_QRS_SESSION_MODE` to `"batch"`.
