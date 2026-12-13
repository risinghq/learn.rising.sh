from value_conflicts import conflicts


def pairs(values):
    return [tuple(pair) for pair in conflicts(values)]


def test_ml_is_inside_chemlab_and_mlreader():
    values = ["ml", "chemlab", "mlReader", "fisica"]
    got = pairs(values)
    assert got == [("ml", "chemlab"), ("ml", "mlReader")], (
        f"With the values {values}, `conflicts` returns {got}."
    )


def test_case_matters():
    values = ["ml", "MLreader", "MLwriter"]
    got = pairs(values)
    assert got == [], f"With the values {values}, `conflicts` returns {got}."


def test_equal_values_are_not_conflicts():
    values = ["ml", "ml"]
    got = pairs(values)
    assert got == [], f"With the values {values}, `conflicts` returns {got}."


def test_output_is_sorted():
    values = ["mlReader", "chemlab", "ml", "mlReader2"]
    got = pairs(values)
    expected = [
        ("ml", "chemlab"),
        ("ml", "mlReader"),
        ("ml", "mlReader2"),
        ("mlReader", "mlReader2"),
    ]
    assert got == expected, f"With the values {values}, `conflicts` returns {got}."
