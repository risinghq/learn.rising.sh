import json

from notebook_code import notebook_code


def notebook(cells):
    out = []
    for kind, source in cells:
        cell = {"cell_type": kind, "metadata": {}, "source": source}
        if kind == "code":
            cell.update({"execution_count": None, "outputs": []})
        out.append(cell)
    return json.dumps({"cells": out, "metadata": {}, "nbformat": 4, "nbformat_minor": 5})


def test_a_notebook_with_markdown_and_two_code_cells():
    kinds = ["markdown", "code", "code"]
    sources = [["# Hello"], ["x = 1 + 2\n", "x"], ["print(x)"]]
    got = notebook_code(notebook(list(zip(kinds, sources))))
    assert got == ["x = 1 + 2\nx", "print(x)"], (
        f"With a notebook of cells {kinds}, `notebook_code` returns {got}."
    )


def test_source_as_one_string():
    kinds = ["code", "markdown", "code"]
    sources = ["a = 1\nb = 2", "text", "c = 3"]
    got = notebook_code(notebook(list(zip(kinds, sources))))
    assert got == ["a = 1\nb = 2", "c = 3"], (
        f"With a notebook of cells {kinds} and the code as one string, `notebook_code` returns {got}."
    )


def test_raw_cells_are_not_code():
    kinds = ["raw", "code", "raw"]
    sources = [["I am not code"], ["y = 2"], ["neither am I"]]
    got = notebook_code(notebook(list(zip(kinds, sources))))
    assert got == ["y = 2"], f"With a notebook of cells {kinds}, `notebook_code` returns {got}."


def test_no_code():
    kinds = ["markdown"]
    sources = [["# Text only"]]
    got = notebook_code(notebook(list(zip(kinds, sources))))
    assert got == [], f"With a notebook of cells {kinds}, `notebook_code` returns {got}."
