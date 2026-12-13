import json


def notebook_code(text):
    notebook = json.loads(text)
    out = []
    for cell in notebook["cells"]:
        if cell["cell_type"] == "code":
            source = cell["source"]
            out.append("".join(source) if isinstance(source, list) else "")
    return out
