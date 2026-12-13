# A new notebook

Write `new_notebook(cells)`: `cells` is a list of `[kind, text]` pairs, where
kind is `markdown` or `code`. Return the JSON text of a notebook with `nbformat`
4 and `nbformat_minor` 5, empty `metadata` and one cell per pair. In each cell,
`source` is the list of lines of the text, each with its newline. Code cells
have a null `execution_count` and empty `outputs`.
