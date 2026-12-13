from grade_code import passes

CODES = {
    "value 3": "def value():\n    return 3\n",
    "value 4": "def value():\n    return 4\n",
    "imports execute": "def value():\n    return 3\n\nfrom qiskit import execute\n",
    "divides by zero": "def value():\n    return 1 / 0\n",
}


def verdict(code):
    return "passes" if passes(CODES[code], 3) else "fails"


def test_passes_the_expected_value_and_fails_another():
    got = (verdict("value 3"), verdict("value 4"))
    assert got == ("passes", "fails"), (
        f"With expected = 3, your `passes` says {got[0]} for `value 3` and {got[1]} for `value 4`."
    )


def test_fails_after_defining_the_function():
    code = "imports execute"
    got = verdict(code)
    assert got == "fails", f"With the code {code!r}, your `passes` says it {got}."


def test_fails_when_called():
    code = "divides by zero"
    got = verdict(code)
    assert got == "fails", f"With the code {code!r}, your `passes` says it {got}."
