# Packages that moved

Write `moved(pins, installed)`. `pins` is the text of a `requirements.txt` with
one `name==version` per line; blank lines and lines that start with `#` do not
count. `installed` is a dictionary from name to version. Return the sorted list
of pinned names that are missing from `installed` or have another version.
