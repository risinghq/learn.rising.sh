import json
from pathlib import Path

from qiskit_ibm_runtime import QiskitRuntimeService

from default_account import path


def defaults():
    content = json.loads(Path(path).read_text())
    return [name for name, account in content.items() if account.get("is_default_account")]


def saved():
    return sorted(QiskitRuntimeService.saved_accounts(filename=path))


def test_only_clase_is_the_default():
    names = defaults()
    assert names == ["clase"], f"In `path` the default accounts are {names}."


def test_both_accounts_remain():
    names = saved()
    assert names == ["clase", "personal"], f"In `path` the saved accounts are {names}."
