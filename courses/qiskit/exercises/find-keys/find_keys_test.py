from find_keys import lines_with_keys

KEY = "Zk3" + "a7Q" * 13 + "x9"
KEY_WITH_SYMBOLS = "Zk-" + "a_Q" * 13 + "x9"


def check(text, expected, case):
    got = list(lines_with_keys(text))
    assert got == expected, f"With {case}, `lines_with_keys` returns {got} and not {expected}."


def test_a_key_in_quotes():
    check(f'import os\ntoken = "{KEY}"\n', [2], "a key on line 2")


def test_a_key_with_symbols():
    check(f"TOKEN={KEY_WITH_SYMBOLS}", [1], "a key that contains `-` and `_`")


def test_several_lines():
    check(f"{KEY}\nnothing\n{KEY}", [1, 3], "keys on lines 1 and 3")


def test_a_hash_is_not_a_key():
    check("sha256: " + "0f" * 32, [], "a 64-character hash")


def test_a_short_run_is_not_a_key():
    check(KEY[:-1], [], "a run of 43 characters")
