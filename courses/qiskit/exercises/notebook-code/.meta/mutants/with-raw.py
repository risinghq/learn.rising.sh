import json


def notebook_code(text):
    notebook = json.loads(text)
    return ["".join(cell["source"]) for cell in notebook["cells"] if cell["cell_type"] != "markdown"]
