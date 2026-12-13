import json
from pathlib import Path

from qiskit_ibm_runtime import QiskitRuntimeService

from save_account import FAKE_KEY, INSTANCE, path, prediction


def saved():
    return QiskitRuntimeService.saved_accounts(filename=path)


def defaults():
    content = json.loads(Path(path).read_text())
    return [name for name, account in content.items() if account.get("is_default_account")]


def test_personal_account_is_saved_with_its_instance():
    accounts = saved()
    assert "personal" in accounts, f"`path` holds the accounts {sorted(accounts)}: `personal` is missing."
    assert accounts["personal"].get("instance") == INSTANCE, "The `personal` account does not store the `INSTANCE`."


def test_your_bet_matches_what_the_file_stores():
    accounts = saved()
    assert "personal" in accounts, "Save the `personal` account first."
    real = "plain text" if accounts["personal"]["token"] == FAKE_KEY else "encrypted"
    assert prediction == real, f"You bet {prediction!r}, but the key in the file is {real}."


def test_default():
    names = defaults()
    assert names == ["personal"], f"In `path` the default accounts are {names}."
