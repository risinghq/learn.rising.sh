# Code of a notebook

Write `notebook_code(text)`: `text` is the content of an `.ipynb` notebook,
which is JSON. Return the list of the code of each cell of type `code`, in
order. The code of a cell (`source`) can be a list of lines or one string.
