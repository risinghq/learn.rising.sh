import json
from pathlib import Path

from qiskit_ibm_runtime import QiskitRuntimeService

path = str(Path.cwd() / "qiskit-ibm.json")
FAKE_KEY = "k" * 44

QiskitRuntimeService.save_account(
    token=FAKE_KEY, name="personal", set_as_default=True, overwrite=True, filename=path
)
# This second account should be the default of QiskitRuntimeService().
QiskitRuntimeService.save_account(
    token=FAKE_KEY, name="clase", set_as_default=False, overwrite=True, filename=path
)

content = json.loads(Path(path).read_text())
defaults = [name for name, account in content.items() if account.get("is_default_account")]
print("Defaults:", defaults)
