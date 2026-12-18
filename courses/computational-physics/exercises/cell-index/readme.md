# Cell index

In `cell_index.py`, write `cell_index(r, L, M)`. `r` is one position, a sequence
of three numbers. `L` is the box length. The box is cut into `M` cells along
each axis. Return the flat index of the cell that holds `r`, as an `int`.

For cell numbers `ix`, `iy` and `iz`, the flat index is
`(ix * M + iy) * M + iz`.

Each cell number is `floor(x / L * M)`. A position outside `[0, L)` belongs to
the periodic image, so take the cell number modulo `M`.
