# Ring with a broken pair

The 4-qubit ring is built from `cz_errors`, which gives the error of each pair.
The table says pair (1, 2) is almost perfect, but you know it is broken. Change
`cz_errors` so that the transpiler never uses that pair.
