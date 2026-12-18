# When to rebuild

In `rebuild_needed.py`, write `rebuild_needed(now, built, L, skin)`. `now` and
`built` are NumPy arrays of shape `(N, 3)`: the positions now and the positions
when the neighbour list was built. `L` is the box length. The list holds every
pair closer than `rc + skin`.

Return `True` when the list may miss a pair. That happens as soon as one atom
has moved more than `skin / 2` since the build.

Take each displacement with the minimum image, since an atom that crossed the
wall has not travelled the length of the box.
