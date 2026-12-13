# Hints

1. An `.ipynb` is a dictionary with a list of cells in `cells`, and each cell
   states its `cell_type`.
2. `markdown` and `raw` cells are not code. If `source` is a list, the lines
   already carry their newline.
3. `json.loads(text)`, a loop over `cells` filtered by `cell_type`, and
   `"".join(...)` on `source`.
