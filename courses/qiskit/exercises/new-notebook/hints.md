# Hints

1. It is the reverse of the previous exercise: from a list of cells to a
   dictionary, and from there to text.
2. Each cell has `cell_type`, `metadata` and `source`; only code cells add
   `execution_count` and `outputs`.
3. `text.splitlines(keepends=True)` splits the text and keeps the newlines;
   `json.dumps` returns the whole notebook.
