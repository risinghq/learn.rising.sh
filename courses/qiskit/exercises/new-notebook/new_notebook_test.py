import json

from new_notebook import new_notebook


def read(text):
    try:
        return json.loads(text)
    except Exception:
        return None


def structure_failures(text, cells):
    nb = read(text)
    if not isinstance(nb, dict):
        return ["it is not JSON"]
    failures = []
    if nb.get("nbformat") != 4:
        failures.append("nbformat is not 4")
    if "nbformat_minor" not in nb or "metadata" not in nb:
        failures.append("nbformat_minor or metadata is missing")
    kinds = [c.get("cell_type") for c in nb.get("cells", [])]
    if kinds != [kind for kind, _ in cells]:
        failures.append(f"the cell types are {kinds}")
    return failures


def text_failures(text, cells):
    nb = read(text)
    if not isinstance(nb, dict):
        return ["it is not JSON"]
    sources = ["".join(c.get("source", [])) for c in nb.get("cells", [])]
    expected = [body for _, body in cells]
    return [] if sources == expected else [f"the text of the cells is {sources}"]


def code_failures(text):
    nb = read(text)
    if not isinstance(nb, dict):
        return ["it is not JSON"]
    failures = []
    for k, c in enumerate(nb.get("cells", [])):
        if c.get("cell_type") == "code":
            if c.get("outputs") != []:
                failures.append(f"cell {k} does not have empty outputs")
            if "execution_count" not in c or c["execution_count"] is not None:
                failures.append(f"cell {k} does not have a null execution_count")
        if not isinstance(c.get("metadata"), dict):
            failures.append(f"cell {k} has no metadata")
    return failures


def test_a_notebook_with_a_text_cell_and_a_code_cell():
    cells = [["markdown", "# Hello"], ["code", "x = 1 + 2"]]
    failures = structure_failures(new_notebook(cells), cells)
    assert not failures, f"With the cells {cells}, `new_notebook` returns a file where {failures}."


def test_cell_text():
    cells = [["markdown", "# Title\ntext"], ["code", "a = 1\nb = a + 1\nb"]]
    failures = text_failures(new_notebook(cells), cells)
    assert not failures, f"With the cells {cells}, `new_notebook` returns a file where {failures}."


def test_code_cells_have_no_results():
    cells = [["code", "x = 1"], ["markdown", "note"], ["code", "x + 1"]]
    failures = code_failures(new_notebook(cells))
    assert not failures, f"With the cells {cells}, `new_notebook` returns a file where {failures}."


def test_no_cells():
    cells = []
    failures = structure_failures(new_notebook(cells), cells)
    assert not failures, f"With the cells {cells}, `new_notebook` returns a file where {failures}."
