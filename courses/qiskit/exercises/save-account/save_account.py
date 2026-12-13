from pathlib import Path

from qiskit_ibm_runtime import QiskitRuntimeService

# Practice credentials: a file in this folder and a fake 44-character key.
path = str(Path.cwd() / "qiskit-ibm.json")
FAKE_KEY = "k" * 44
INSTANCE = "crn:v1:bluemix:public:quantum-computing:us-east:a/practica:curso::"

# TODO: save the "personal" account here with QiskitRuntimeService.save_account

saved = QiskitRuntimeService.saved_accounts(filename=path)
print(sorted(saved))

# TODO: bet: is the key stored "encrypted" or in "plain text"?
prediction = ""
