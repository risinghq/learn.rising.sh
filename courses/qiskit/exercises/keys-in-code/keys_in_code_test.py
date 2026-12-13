from keys_in_code import files_with_keys


def test_detects_token_and_apikey_in_double_quotes():
    files = {
        "a.py": 'service = QiskitRuntimeService(token="FAKE_TOKEN_0123456789ABCDEF")\n',
        "c.py": 'apikey = "FAKE_APIKEY_0123456789AB"\n',
        "z.py": "x = 1\n",
    }
    got = files_with_keys(files)
    assert got == ["a.py", "c.py"], f"With the files {files}, `files_with_keys` returns {got}."


def test_api_key_and_single_quotes():
    files = {
        "b.py": "api_key = 'FAKE_KEY_ABCDEFGHIJKLMNOP'\n",
        "e.py": "token='FAKE_TOKEN_ABCDEFGHIJKLMNOP'\n",
        "f.py": 'api_key  =  "FAKE_KEY_ABCDEFGHIJKLMNOP"\n',
    }
    got = files_with_keys(files)
    assert got == ["b.py", "e.py", "f.py"], (
        f"With the files {files}, `files_with_keys` returns {got}."
    )


def test_environment_and_empty_values_are_not_keys():
    files = {
        "d.py": 'token = os.environ["QISKIT_IBM_TOKEN"]\n',
        "g.py": 'api_key = ""\n',
        "h.py": "token = os.getenv('QISKIT_IBM_TOKEN')\n",
    }
    got = files_with_keys(files)
    assert got == [], f"With the files {files}, `files_with_keys` returns {got}."


def test_short_values_are_not_keys():
    files = {"i.py": "token = 'abc123'\n", "j.py": 'apikey = "demo"\n'}
    got = files_with_keys(files)
    assert got == [], f"With the files {files}, `files_with_keys` returns {got}."
